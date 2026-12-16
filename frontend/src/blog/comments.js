// Talks to the /api Lambda (infra/lambda/api/app.mjs) for the comments under a blog post (#125).
const COMMENTS = '/api/comments'

// The server's limits, after it trims the text (app.mjs, postComment).
export const MAX_NAME = 80
export const MAX_TEXT = 2000

// /api exists only behind CloudFront: the staging copy on GitHub Pages has none, so it shows no
// comments and sends nothing (frontend/CLAUDE.md, Staging build).
export const COMMENTS_ENABLED = !process.env.VUE_APP_STAGING

// [{ name, text, createdAt }], approved comments only, oldest first.
export async function fetchComments (slug) {
  const response = await fetch(COMMENTS + '?slug=' + encodeURIComponent(slug))
  if (!response.ok) throw new Error('comments ' + slug + ': ' + response.status)
  const comments = await response.json()
  if (!Array.isArray(comments)) throw new Error('comments ' + slug + ': not a list')
  return comments
}

// `website` is the hidden honeypot field: the server drops a comment that fills it, with the same
// answer it gives a real one.
export async function sendComment ({ slug, name, text, website }) {
  const response = await fetch(COMMENTS, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ slug, name, text, website })
  })
  if (!response.ok) throw new Error('comment ' + slug + ': ' + response.status)
}
