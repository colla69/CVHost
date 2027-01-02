// An in-browser stand-in for /api (#146), for the staging copy on GitHub Pages and `npm run serve`,
// neither of which has the Lambda. It is loaded only when VITE_FAKE_API is 'true', which
// `build:staging` and `.env.development` set and the production build never does.
//
// Everything lives in this module's variables, so it is gone on reload and on every redeploy: the
// owner accepted that. Nothing goes into localStorage, sessionStorage or a cookie (infra/CLAUDE.md,
// § 25 TDDDG).
import { MAX_NAME, MAX_TEXT } from '@/blog/comments'
import { daysBetween } from '@/admin/stats'
// The one copy of the rules, so staging holds back what the site holds back. vite.config.mjs allows
// the dev server to serve this one file from outside frontend/.
import { holdReason } from '../../infra/lambda/api/moderation.mjs'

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

// The Lambda's rules (#213), from the Lambda's own module: a comment no rule matches shows at once, a
// held one goes to the /admin list. Returns the status, as the Lambda does; the honeypot drops the
// comment silently and answers like for a published one.
export async function sendComment ({ slug, name, text, website }) {
  if (website) return 'approved'
  const createdAt = new Date().toISOString()
  const comment = { name: trimmed(name, MAX_NAME, 'name'), text: trimmed(text, MAX_TEXT, 'text') }
  const reason = holdReason(comment)
  if (reason) {
    pendingComments.push({ ...comment, slug, createdAt: createdAt + '#fake' + pendingComments.length, status: 'pending', holdReason: reason })
    return 'pending'
  }
  commentsFor(slug).push({ ...comment, createdAt })
  return 'approved'
}

export function sendBeacon (url, body) {
  beacons.push({ url, body })
  // The console is the only place the owner can see what would have been sent.
  // eslint-disable-next-line no-console
  console.info('[fake /api]', url, body)
}

// The admin routes (#174), for /admin on staging and the dev server, which skip the Cognito sign-in.
// Made-up views: the same few rows on every day, so a range shows how the tables fill. `visit` names
// the page load a view belongs to (#189): visit a has three views, so the totals show visits and
// views apart. A visit's first view carries its referrer. `visibleMs` feeds the reading table (#206):
// the blog views are a long read, a bounce and one with no exit beacon. They name the one real post,
// so its word count from posts/index.json gives a read rate; rename them when that post goes. The
// scroll depth (#207): the long read reached the end, the bounce did not. The source tag (#215): two
// visits came through a shared link, the others had none.
const SAMPLE_POST = '/blog/sounds-like-me-spirit'
const SAMPLE_VISITS = [
  { visit: 'a', path: '/', referrer: 'linkedin.com', source: 'linkedin', country: 'DE', browser: 'Firefox', os: 'Linux', device: 'desktop', lang: 'de', bot: false, visibleMs: 12000 },
  { visit: 'b', path: '/', country: 'IT', browser: 'Chrome', os: 'Android', device: 'mobile', lang: 'it', bot: false, visibleMs: 4000 },
  { visit: 'a', path: '/projectInfos', country: 'DE', browser: 'Firefox', os: 'Linux', device: 'desktop', lang: 'de', bot: false, visibleMs: 45000 },
  { visit: 'c', path: SAMPLE_POST, referrer: 'github.com', source: 'hn', country: 'DE', browser: 'Safari', os: 'iOS', device: 'mobile', lang: 'en', bot: false, visibleMs: 3000, maxScroll: 25 },
  { visit: 'a', path: SAMPLE_POST, country: 'DE', browser: 'Firefox', os: 'Linux', device: 'desktop', lang: 'de', bot: false, visibleMs: 240000, maxScroll: 100 },
  { visit: 'd', path: SAMPLE_POST, country: 'AT', browser: 'Edge', os: 'Windows', device: 'tablet', lang: 'de', bot: false },
  { visit: 'e', path: '/', country: 'US', browser: 'other', os: 'other', device: 'desktop', bot: true, botReason: 'Googlebot' }
]

// Pending comments by made-up people. The first was held for its link (#213). The second holds
// markup, to show it renders as text, and has no holdReason, like a comment from before #213.
let pendingComments = [
  { slug: SAMPLE_POST.slice('/blog/'.length), createdAt: '2026-12-10T10:00:00.000Z#a1b2c3', name: 'Erika Muster', text: 'Waiting for a decision. More at www.example.test', status: 'pending', holdReason: 'link' },
  { slug: 'placeholder', createdAt: '2026-12-11T11:30:00.000Z#d4e5f6', name: '<b>Bold</b> Name', text: 'Is <b>this</b> bold?', status: 'pending' }
]

// Approved comments, for the comment counts of the reading table (#211): two on the sample post, which
// also has one pending, and one on 'placeholder', a post with comments but no views.
const approvedComments = [
  { slug: SAMPLE_POST.slice('/blog/'.length), createdAt: '2026-12-01T08:00:00.000Z#111aaa', name: 'Erika Muster', text: 'An approved sample.', status: 'approved' },
  { slug: SAMPLE_POST.slice('/blog/'.length), createdAt: '2026-12-02T09:30:00.000Z#222bbb', name: 'Mario Rossi', text: 'Another approved sample.', status: 'approved' },
  { slug: 'placeholder', createdAt: '2026-12-03T10:00:00.000Z#333ccc', name: 'Erika Muster', text: 'On a post with no views.', status: 'approved' }
]

// Any range works, as the page splits a long one (#230). The number of views comes from the day
// itself, not its place in the range, so a day shows the same in every piece and every range; every
// ninth day has none, so the heatmap shows empty days too.
export async function adminVisits (from, to) {
  return daysBetween(from, to).flatMap(day =>
    SAMPLE_VISITS.slice(0, (Date.parse(day) / 86400000 * 5) % 9).map(({ visit, ...view }, i) =>
      ({ ...view, id: day + '-' + i, visitId: day + '-' + visit, day, enterAt: day + 'T12:0' + i + ':00.000Z' })))
}

// The rejected ones are not kept: nothing on the page reads them.
export async function adminComments (status) {
  const comments = { pending: pendingComments, approved: approvedComments }[status] || []
  return comments.map(comment => ({ ...comment }))
}

// An approved comment then shows under its post, as on the real site.
export async function adminModerate (decision, { slug, createdAt }) {
  const comment = pendingComments.find(c => c.slug === slug && c.createdAt === createdAt)
  if (!comment) throw new Error('admin moderate: no such comment')
  pendingComments = pendingComments.filter(c => c !== comment)
  if (decision !== 'approve') return
  approvedComments.push({ ...comment, status: 'approved' })
  commentsFor(slug).push({ name: comment.name, text: comment.text, createdAt: createdAt.split('#')[0] })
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
