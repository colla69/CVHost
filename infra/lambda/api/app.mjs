import { describeVisitor } from './visitor.mjs'

// Small on purpose: no body is ever bigger than this, and the limit keeps the tables from becoming
// anyone's free storage (infra/CLAUDE.md, cost guards).
export const MAX_VISIT_BODY = 1024
export const MAX_COMMENT_BODY = 4096

const VIEW_ID = /^[A-Za-z0-9-]{8,64}$/
const PAGE_PATH = /^\/[A-Za-z0-9/._~-]{0,199}$/
const HOST = /^[a-z0-9]([a-z0-9-]{0,62}\.)*[a-z0-9-]{1,63}$/
const SLUG = /^[a-z0-9][a-z0-9-]{0,99}$/
const MAX_VISIBLE_MS = 7 * 24 * 3600 * 1000

/**
 * Builds the Lambda handler for a Function URL event. The store is passed in so the routing and
 * validation run in tests without AWS:
 *
 *   const handler = createHandler({ store: dynamoStore(client, tables), now: () => new Date() })
 *   await handler({ rawPath: '/api/comments', requestContext: { http: { method: 'GET' } }, ... })
 */
export function createHandler ({ store, now }) {
  const routes = {
    'POST /api/visit/enter': (request) => enterVisit(request, store, now),
    'POST /api/visit/exit': (request) => exitVisit(request, store, now),
    'POST /api/comments': (request) => postComment(request, store, now),
    'GET /api/comments': (request) => listComments(request, store)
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
  const body = readJson(event, MAX_VISIT_BODY, ['id', 'path', 'referrer'])
  const enteredAt = now().toISOString()
  const visit = {
    id: required(body.id, VIEW_ID, 'id'),
    path: required(withoutQuery(body.path), PAGE_PATH, 'path'),
    enterAt: enteredAt,
    day: enteredAt.slice(0, 10),
    referrer: optional(typeof body.referrer === 'string' ? body.referrer.toLowerCase() : body.referrer, HOST, 'referrer'),
    ...describeVisitor(event.headers ?? {})
  }
  const created = await store.putVisit(visit)
  return created ? reply(204) : reply(409, { error: 'visit exists' })
}

async function exitVisit (event, store, now) {
  const body = readJson(event, MAX_VISIT_BODY, ['id', 'visibleMs'])
  const id = required(body.id, VIEW_ID, 'id')
  const visibleMs = body.visibleMs
  if (visibleMs !== undefined && !(Number.isInteger(visibleMs) && visibleMs >= 0 && visibleMs <= MAX_VISIBLE_MS)) {
    throw new BadRequest('visibleMs')
  }
  const updated = await store.exitVisit({ id, exitAt: now().toISOString(), visibleMs })
  return updated ? reply(204) : reply(404, { error: 'no open visit' })
}

async function postComment (event, store, now) {
  const body = readJson(event, MAX_COMMENT_BODY, ['slug', 'name', 'text', 'website'])
  // The form's hidden honeypot (#125): only a bot fills it. It gets the same answer as a person, so
  // it cannot tell that its comment was dropped.
  if (body.website) return reply(202, { status: 'pending' })
  await store.putComment({
    slug: required(body.slug, SLUG, 'slug'),
    // A random suffix keeps two comments in the same millisecond from overwriting each other.
    createdAt: `${now().toISOString()}#${Math.random().toString(36).slice(2, 8)}`,
    name: text(body.name, 80, 'name'),
    text: text(body.text, 2000, 'text'),
    status: 'pending'
  })
  return reply(202, { status: 'pending' })
}

async function listComments (event, store) {
  const slug = required(event.queryStringParameters?.slug, SLUG, 'slug')
  const comments = await store.approvedComments(slug)
  return reply(200, comments.map(({ name, text, createdAt }) => ({ name, text, createdAt: createdAt.split('#')[0] })))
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
