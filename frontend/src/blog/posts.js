// Reads the JSON that blog.js (frontend/) builds from the markdown posts here. Every read is one
// request, so the CDN logs count each article opened (#124).
const POSTS = '/posts/'

// The blog is English only, an exception to the trilingual rule, so its dates are too.
const LOCALE = 'en-GB'

// [{ slug, title, date, summary }], newest first.
export function fetchPostIndex () {
  return fetchJson(POSTS + 'index.json')
}

// { slug, title, date, summary, html }, or null when no post has this slug. Rejects when the post
// could not be fetched at all (no connection, a server error), so that is not mistaken for "no post".
// A missing file is a 403 or 404 from S3 behind the CDN, and index.html with 200 from the dev server.
export async function fetchPost (slug) {
  const response = await fetch(POSTS + encodeURIComponent(slug) + '.json')
  if (response.status === 403 || response.status === 404) return null
  if (!response.ok) throw new Error('post ' + slug + ': ' + response.status)
  return response.json().catch(() => null)
}

// A front-matter date (YYYY-MM-DD) as "15 December 2026", the same day in every time zone.
export function formatPostDate (date) {
  return new Date(date).toLocaleDateString(LOCALE, { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' })
}

async function fetchJson (url) {
  const response = await fetch(url)
  if (!response.ok) throw new Error(url + ': ' + response.status)
  return response.json()
}
