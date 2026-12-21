// Talks to the /api Lambda (infra/lambda/api/app.mjs) for the comments under a blog post (#125).
const COMMENTS = '/api/comments'

// The server's limits, after it trims the text (app.mjs, postComment).
export const MAX_NAME = 80
export const MAX_TEXT = 2000

// Each `if` spells out process.env.VITE_FAKE_API on purpose: vite.config.mjs defines it as a constant,
// so the build leaves the fake out of the production bundle entirely (#146, frontend/CLAUDE.md,
// Staging build). Not import.meta.env: the tests load this file in Node, where import.meta fails.

// [{ name, text, createdAt }], approved comments only, oldest first.
export async function fetchComments (slug) {
  if (process.env.VITE_FAKE_API === 'true') return (await import('@/fakeApi')).fetchComments(slug)
  const response = await fetch(COMMENTS + '?slug=' + encodeURIComponent(slug))
  if (!response.ok) throw new Error('comments ' + slug + ': ' + response.status)
  const comments = await response.json()
  if (!Array.isArray(comments)) throw new Error('comments ' + slug + ': not a list')
  return comments
}

// `website` is the hidden honeypot field: the server drops a comment that fills it, with the same
// answer it gives a real one. Returns the status the server gave the comment (#213): 'approved' when
// it is live at once, 'pending' when a rule held it back for the owner.
export async function sendComment ({ slug, name, text, website }) {
  if (process.env.VITE_FAKE_API === 'true') return (await import('@/fakeApi')).sendComment({ slug, name, text, website })
  const response = await fetch(COMMENTS, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ slug, name, text, website })
  })
  if (!response.ok) throw new Error('comment ' + slug + ': ' + response.status)
  const { status } = await response.json()
  return status === 'approved' ? 'approved' : 'pending'
}
