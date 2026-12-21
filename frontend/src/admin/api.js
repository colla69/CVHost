// The /api/admin routes of #173 (infra/lambda/api/app.mjs). Every call carries the admin access
// token; a 401 throws Unauthorized, and the page then drops the tokens and asks for a new sign-in.
//
// Each `if` spells out process.env.VITE_FAKE_API, as src/blog/comments.js does, so the production
// build leaves the fake out (frontend/CLAUDE.md, Staging build).
import { accessToken } from '@/admin/auth'

const ADMIN = '/api/admin'

export class Unauthorized extends Error {}

// The visit rows of the UTC days `from` to `to` (YYYY-MM-DD, both included, at most MAX_VISIT_DAYS).
export async function fetchVisits (from, to) {
  if (process.env.VITE_FAKE_API === 'true') return (await import('@/fakeApi')).adminVisits(from, to)
  return call('GET', '/visits?' + new URLSearchParams({ from, to }))
}

// [{ slug, createdAt, name, text, status }], every comment of one status: 'pending' (the ones waiting
// for a decision), 'approved' or 'rejected'. The Lambda returns all of them, of every date.
export async function fetchComments (status) {
  if (process.env.VITE_FAKE_API === 'true') return (await import('@/fakeApi')).adminComments(status)
  return call('GET', '/comments?' + new URLSearchParams({ status }))
}

// `decision` is 'approve' or 'reject'.
export async function moderate (decision, { slug, createdAt }) {
  if (process.env.VITE_FAKE_API === 'true') return (await import('@/fakeApi')).adminModerate(decision, { slug, createdAt })
  return call('POST', '/comments/' + decision, { slug, createdAt })
}

async function call (method, path, body) {
  const token = accessToken()
  if (!token) throw new Unauthorized('no token')
  const headers = { authorization: 'Bearer ' + token }
  if (body) headers['content-type'] = 'application/json'
  const response = await fetch(ADMIN + path, { method, headers, body: body && JSON.stringify(body) })
  if (response.status === 401) throw new Unauthorized(path)
  if (!response.ok) throw new Error('admin ' + path + ': ' + response.status)
  return response.status === 204 ? undefined : response.json()
}
