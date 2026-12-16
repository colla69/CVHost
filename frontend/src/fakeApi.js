// An in-browser stand-in for /api (#146), for the staging copy on GitHub Pages and `npm run serve`,
// neither of which has the Lambda. It is loaded only when VUE_APP_FAKE_API is 'true', which
// `build:staging` and `.env.development` set and the production build never does.
//
// Everything lives in this module's variables, so it is gone on reload and on every redeploy: the
// owner accepted that. Nothing goes into localStorage, sessionStorage or a cookie (infra/CLAUDE.md,
// § 25 TDDDG).
import { MAX_NAME, MAX_TEXT } from '@/blog/comments'

// Made-up people, the same for every post.
const SAMPLES = [
  { name: 'Erika Muster', text: 'A sample comment, so the list has something in it.', createdAt: '2026-12-01T08:00:00.000Z' },
  { name: 'Mario Rossi', text: 'A second sample.\nIt has two lines.', createdAt: '2026-12-02T09:30:00.000Z' }
]

const commentsBySlug = {}
const beacons = []

export async function fetchComments (slug) {
  return commentsFor(slug).slice()
}

// Shows a comment at once, with no moderation step, so the whole flow can be tried. Returns the
// comment to show, or nothing when the honeypot dropped it, as the Lambda drops it silently.
export async function sendComment ({ slug, name, text, website }) {
  if (website) return undefined
  const comment = { name: trimmed(name, MAX_NAME, 'name'), text: trimmed(text, MAX_TEXT, 'text'), createdAt: new Date().toISOString() }
  commentsFor(slug).push(comment)
  return comment
}

export function sendBeacon (url, body) {
  beacons.push({ url, body })
  // The console is the only place the owner can see what would have been sent.
  // eslint-disable-next-line no-console
  console.info('[fake /api]', url, body)
}

function commentsFor (slug) {
  if (!commentsBySlug[slug]) commentsBySlug[slug] = SAMPLES.map(sample => ({ ...sample }))
  return commentsBySlug[slug]
}

// The Lambda's check (infra/lambda/api/app.mjs, text): trimmed, not empty, not too long.
function trimmed (value, maxLength, field) {
  const result = typeof value === 'string' ? value.trim() : ''
  if (result.length === 0 || result.length > maxLength) throw new Error('comment: bad ' + field)
  return result
}
