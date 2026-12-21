import { holdReason } from './moderation.mjs'
import { describeVisitor } from './visitor.mjs'

// Small on purpose: no body is ever bigger than this, and the limit keeps the tables from becoming
// anyone's free storage (infra/CLAUDE.md, cost guards).
export const MAX_VISIT_BODY = 1024
export const MAX_COMMENT_BODY = 4096

const VIEW_ID = /^[A-Za-z0-9-]{8,64}$/
const PAGE_PATH = /^\/[A-Za-z0-9/._~-]{0,199}$/
const HOST = /^[a-z0-9]([a-z0-9-]{0,62}\.)*[a-z0-9-]{1,63}$/
const SLUG = /^[a-z0-9][a-z0-9-]{0,99}$/
// The ?from= tag on a link the owner shared (#215). frontend/src/tracking.js checks the same pattern
// and sends nothing otherwise, so a link cannot carry free text into the table. Keep the two in step.
const SOURCE = /^[a-z0-9-]{1,32}$/
const MAX_VISIBLE_MS = 7 * 24 * 3600 * 1000
// Quarters only (#207): a finer value would say more about one reader than the dashboard needs.
const SCROLL_STEPS = [0, 25, 50, 75, 100]
const DAY = /^\d{4}-\d{2}-\d{2}$/
const COMMENT_ID = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z#[a-z0-9]{1,8}$/
const COMMENT_STATUSES = ['pending', 'approved', 'rejected']
const DAY_MS = 24 * 3600 * 1000

// One admin call reads at most this many days of the byDay index, so it cannot turn into a read of
// the whole Visits table.
export const MAX_VISIT_DAYS = 31

/**
 * Builds the Lambda handler for a Function URL event. The store and the admin token verifier are
 * passed in so the routing and validation run in tests without AWS:
 *
 *   const handler = createHandler({ store: dynamoStore(client, tables), now: () => new Date(), verifier: adminVerifier(pool) })
 *   await handler({ rawPath: '/api/comments', requestContext: { http: { method: 'GET' } }, ... })
 */
export function createHandler ({ store, now, verifier }) {
  const admin = (route) => async (request) => (await isAdmin(request, verifier)) ? route(request) : reply(401, { error: 'unauthorized' })
  const routes = {
    'POST /api/visit/enter': (request) => enterVisit(request, store, now),
    'POST /api/visit/exit': (request) => exitVisit(request, store, now),
    'POST /api/comments': (request) => postComment(request, store, now),
    'GET /api/comments': (request) => listComments(request, store),
    'GET /api/admin/visits': admin((request) => adminVisits(request, store)),
    'GET /api/admin/comments': admin((request) => adminComments(request, store)),
    'POST /api/admin/comments/approve': admin((request) => moderateComment(request, store, 'approved')),
    'POST /api/admin/comments/reject': admin((request) => moderateComment(request, store, 'rejected'))
  }

  return async function handler (event) {
    const route = routes[`${event.requestContext?.http?.method} ${event.rawPath}`]
    if (!route) return reply(404, { error: 'not found' })
    try {
      return await route(event)
    } catch (error) {
      if (error instanceof BadRequest) return reply(400, { error: error.message })
      // The message only: the event holds the visitor's IP and headers, which must not reach the logs.
      console.error(JSON.stringify({ msg: 'request failed', route: event.rawPath, error: error.message }))
      return reply(500, { error: 'internal error' })
    }
  }
}

async function enterVisit (event, store, now) {
  const body = readJson(event, MAX_VISIT_BODY, ['id', 'visitId', 'path', 'referrer', 'from'])
  const enteredAt = now().toISOString()
  const id = required(body.id, VIEW_ID, 'id')
  const visit = {
    id,
    // One page load (#189). A bundle cached from before then sends none: that view is its own visit.
    visitId: body.visitId === undefined ? id : required(body.visitId, VIEW_ID, 'visitId'),
    path: required(withoutQuery(body.path), PAGE_PATH, 'path'),
    enterAt: enteredAt,
    day: enteredAt.slice(0, 10),
    referrer: optional(typeof body.referrer === 'string' ? body.referrer.toLowerCase() : body.referrer, HOST, 'referrer'),
    source: optional(body.from, SOURCE, 'from'),
    ...describeVisitor(event.headers ?? {})
  }
  const created = await store.putVisit(visit)
  return created ? reply(204) : reply(409, { error: 'visit exists' })
}

async function exitVisit (event, store, now) {
  const body = readJson(event, MAX_VISIT_BODY, ['id', 'visibleMs', 'maxScroll'])
  const id = required(body.id, VIEW_ID, 'id')
  const visibleMs = body.visibleMs
  if (visibleMs !== undefined && !(Number.isInteger(visibleMs) && visibleMs >= 0 && visibleMs <= MAX_VISIBLE_MS)) {
    throw new BadRequest('visibleMs')
  }
  const maxScroll = body.maxScroll
  if (maxScroll !== undefined && !SCROLL_STEPS.includes(maxScroll)) throw new BadRequest('maxScroll')
  const updated = await store.exitVisit({ id, exitAt: now().toISOString(), visibleMs, maxScroll })
  return updated ? reply(204) : reply(404, { error: 'no open visit' })
}

async function postComment (event, store, now) {
  const body = readJson(event, MAX_COMMENT_BODY, ['slug', 'name', 'text', 'website'])
  // The form's hidden honeypot (#125): only a bot fills it. It gets the answer most people get, so
  // it cannot tell that its comment was dropped.
  if (body.website) return reply(202, { status: 'approved' })
  const comment = {
    slug: required(body.slug, SLUG, 'slug'),
    // A random suffix keeps two comments in the same millisecond from overwriting each other.
    createdAt: `${now().toISOString()}#${Math.random().toString(36).slice(2, 8)}`,
    name: text(body.name, 80, 'name'),
    text: text(body.text, 2000, 'text')
  }
  // Live at once unless a rule holds it back for the owner (#213, moderation.mjs).
  const reason = holdReason(comment)
  const status = reason ? 'pending' : 'approved'
  await store.putComment({ ...comment, status, holdReason: reason })
  return reply(202, { status })
}

async function listComments (event, store) {
  const slug = required(event.queryStringParameters?.slug, SLUG, 'slug')
  const comments = await store.approvedComments(slug)
  return reply(200, comments.map(({ name, text, createdAt }) => ({ name, text, createdAt: createdAt.split('#')[0] })))
}

// A function URL hands the header names over in lower case.
async function isAdmin (event, verifier) {
  const match = /^Bearer (\S+)$/.exec(event.headers?.authorization ?? '')
  if (!match) return false
  try {
    await verifier.verify(match[1])
    return true
  } catch (error) {
    // The error class only: the message can quote the token's claims.
    console.error(JSON.stringify({ msg: 'admin token refused', route: event.rawPath, error: error.constructor?.name }))
    return false
  }
}

async function adminVisits (event, store) {
  const days = dayRange(event.queryStringParameters?.from, event.queryStringParameters?.to)
  return reply(200, await store.visitsOnDays(days))
}

// Both ends inclusive, UTC days, as the day field of a visit row.
function dayRange (from, to) {
  const start = parseDay(from, 'from')
  const end = parseDay(to, 'to')
  const count = (end - start) / DAY_MS + 1
  if (count < 1) throw new BadRequest('from is after to')
  if (count > MAX_VISIT_DAYS) throw new BadRequest(`range over ${MAX_VISIT_DAYS} days`)
  return Array.from({ length: count }, (_, i) => new Date(start + i * DAY_MS).toISOString().slice(0, 10))
}

// Date.parse accepts 2026-02-31 and rolls it over; the round trip catches that.
function parseDay (value, field) {
  const time = typeof value === 'string' && DAY.test(value) ? Date.parse(`${value}T00:00:00Z`) : NaN
  if (Number.isNaN(time) || new Date(time).toISOString().slice(0, 10) !== value) throw new BadRequest(field)
  return time
}

async function adminComments (event, store) {
  const status = event.queryStringParameters?.status ?? 'pending'
  if (!COMMENT_STATUSES.includes(status)) throw new BadRequest('status')
  return reply(200, await store.commentsByStatus(status))
}

// The same move as scripts/comments.py approve|reject: only the status changes.
async function moderateComment (event, store, status) {
  const body = readJson(event, MAX_COMMENT_BODY, ['slug', 'createdAt'])
  const updated = await store.setCommentStatus({
    slug: required(body.slug, SLUG, 'slug'),
    createdAt: required(body.createdAt, COMMENT_ID, 'createdAt'),
    status
  })
  return updated ? reply(204) : reply(404, { error: 'no such comment' })
}

// sendBeacon posts text/plain, fetch posts application/json; both carry the same JSON text.
function readJson (event, maxBytes, allowedFields) {
  const raw = event.isBase64Encoded ? Buffer.from(event.body ?? '', 'base64').toString('utf8') : (event.body ?? '')
  if (Buffer.byteLength(raw, 'utf8') > maxBytes) throw new BadRequest('body too large')
  let body
  try {
    body = JSON.parse(raw)
  } catch {
    throw new BadRequest('body is not JSON')
  }
  if (body === null || typeof body !== 'object' || Array.isArray(body)) throw new BadRequest('body is not an object')
  const unknown = Object.keys(body).filter((key) => !allowedFields.includes(key))
  if (unknown.length > 0) throw new BadRequest(`unknown field: ${unknown[0].slice(0, 32)}`)
  return body
}

function required (value, pattern, field) {
  if (typeof value !== 'string' || !pattern.test(value)) throw new BadRequest(field)
  return value
}

function optional (value, pattern, field) {
  return value === undefined || value === '' ? undefined : required(value, pattern, field)
}

function text (value, maxLength, field) {
  if (typeof value !== 'string') throw new BadRequest(field)
  const trimmed = value.trim()
  if (trimmed.length === 0 || trimmed.length > maxLength) throw new BadRequest(field)
  return trimmed
}

// infra/CLAUDE.md: the path is stored without its query string, so nothing a visitor typed is kept.
function withoutQuery (path) {
  return typeof path === 'string' ? path.split(/[?#]/)[0] : path
}

function reply (statusCode, body) {
  return {
    statusCode,
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
    body: body === undefined ? '' : JSON.stringify(body)
  }
}

class BadRequest extends Error {}
