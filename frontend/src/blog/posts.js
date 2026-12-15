// Reads the JSON that blog.js (frontend/) builds from the markdown posts here. Every read is one
// request, so the CDN logs count each article opened (#124).
const POSTS = '/posts/'

// The blog is English only, an exception to the trilingual rule, so its dates are too.
const LOCALE = 'en-GB'

// [{ slug, title, date, summary }], newest first.
export function fetchPostIndex () {
  return fetchJson(POSTS + 'index.json')
}

// { slug, title, date, summary, html }, or null when no post has this slug.
export function fetchPost (slug) {
  return fetchJson(POSTS + encodeURIComponent(slug) + '.json').catch(() => null)
}

// A front-matter date (YYYY-MM-DD) as "15 December 2026", the same day in every time zone.
export function formatPostDate (date) {
  return new Date(date).toLocaleDateString(LOCALE, { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' })
}

// The dev server answers a missing file with index.html and status 200, so a body that is not JSON
// counts as missing too.
async function fetchJson (url) {
  const response = await fetch(url)
  if (!response.ok) throw new Error(url + ': ' + response.status)
  return response.json()
}
