// Turns the raw visit rows of GET /api/admin/visits into the admin page's tables (#174). A row has
// the fields infra/CLAUDE.md lists: visitId, path, day, referrer, source, country, browser, os, device, lang, bot.
// Bot visits are left out of every count and only counted themselves, since a dashboard about people
// is what the owner reads.

// The Lambda's limit on one range (MAX_VISIT_DAYS in infra/lambda/api/app.mjs).
// The page cuts a longer range into pieces of this size (#230, splitRange).
export const MAX_VISIT_DAYS = 31
export const DEFAULT_DAYS = 7
// The first UTC day a visit could be stored: release 2.0.0 shipped the tracking beacons, and
// CvHostApi was wired into CloudFront at /api/* the same day (7298671). "All time" starts here (#230).
export const FIRST_VISIT_DAY = '2026-12-16'
// The Lambda has a reserved concurrency of 5 (infra/bin/cvhost.ts), shared with the visitors'
// beacons. A long range takes at most 2 of them at once, so the beacons still get through (#230).
export const PARALLEL_VISIT_REQUESTS = 2
// The preset ranges of /admin (#230), in the order of their buttons. `days` counts back from today.
export const PRESETS = [
  { id: 'days7', days: 7 },
  { id: 'days30', days: 30 },
  { id: 'days90', days: 90 },
  { id: 'year' },
  { id: 'all' }
]
export const HEAT_LEVELS = 4
// A month label needs this many week columns before the next one, or the two overlap.
const MIN_LABEL_WEEKS = 3

const DAY_MS = 24 * 60 * 60 * 1000

//
// A visit is one page load (#189): its views share a visitId. A row from before visit ids has none
// and counts as its own visit. Every table but the pages counts visits, and a visit takes its day,
// referrer, country, browser and device from its first view; the pages table counts views.
export function summarize (rows, from, to) {
  const people = rows.filter(row => !row.bot)
  const visits = firstViews(people)
  return {
    visits: visits.length,
    views: people.length,
    bots: firstViews(rows.filter(row => row.bot)).length,
    byDay: daysBetween(from, to).map(day => ({ key: day, count: visits.filter(visit => visit.day === day).length })),
    byPage: countBy(people, 'path'),
    byReferrer: countBy(visits.filter(visit => visit.referrer), 'referrer').slice(0, 10),
    // The ?from= tag of a shared link (#215). A visit without one counts as NO_SOURCE, so the table
    // shows how many came in some other way.
    bySource: countBy(visits.map(visit => ({ source: visit.source || NO_SOURCE })), 'source'),
    byCountry: countBy(visits, 'country'),
    byBrowser: countBy(visits, 'browser'),
    byDevice: countBy(visits, 'device')
  }
}

// The reading table (#206). A view's visibleMs is the time its tab was in front; a view whose exit
// beacon never arrived has none, so it counts as a view but not in the time, read and bounce figures.
//
// 230 words a minute is a common average for reading on a screen. The site label uses a slower 200
// (blog.js) so that it never promises a short read; here the middle figure judges what a read is.
export const READ_WORDS_PER_MINUTE = 230
// A reader who stayed for 60% of the reading time has read most of the post, or skimmed all of it.
export const READ_SHARE = 0.6
// A short post still needs 30 seconds, or a quick glance at it would count as a read.
export const MIN_READ_MS = 30 * 1000
// Under 10 seconds the visitor left before reading past the title.
export const BOUNCE_MS = 10 * 1000
export const TOP_POST_REFERRERS = 3
export const NO_SOURCE = '–'

const BLOG_PATH = /^\/blog\/([a-z0-9]+(?:-[a-z0-9]+)*)$/

// One entry per blog post in `posts` (posts/index.json), and per post with views or comments. A post
// with no view in the range still gets a card (#229): dispensable-me went live on 2027-01-01 and was
// missing, since the owner's own views are not counted. Most viewed first, newest first on a tie.
// A post missing from the index (deleted since) has no word count, so its read rate is null, and no
// date, so it comes last on a tie. Each rate is a share of the measured views, the ones with a
// visibleMs, and null when there are none.
//
// `comments` is the result of commentCounts, or null while the comments are not loaded: then each
// entry's comments are null. The counts are of all time (#211), since the comment rows are not
// fetched per range.
export function readingByPost (rows, posts, comments = null) {
  const wordsBySlug = new Map(posts.map(post => [post.slug, post.words]))
  const dateBySlug = new Map(posts.map(post => [post.slug, post.date || '']))
  const viewsBySlug = new Map([...posts.map(post => post.slug), ...(comments?.keys() || [])].map(slug => [slug, []]))
  // Dates are ISO days, so they sort as strings.
  const newestFirst = (a, b) => (dateBySlug.get(b.slug) || '').localeCompare(dateBySlug.get(a.slug) || '')
  for (const row of rows) {
    const slug = !row.bot && BLOG_PATH.exec(row.path || '')?.[1]
    if (!slug) continue
    if (!viewsBySlug.has(slug)) viewsBySlug.set(slug, [])
    viewsBySlug.get(slug).push(row)
  }
  return [...viewsBySlug].map(([slug, views]) => {
    const times = views.map(view => view.visibleMs).filter(ms => Number.isFinite(ms))
    const readMs = readThresholdMs(wordsBySlug.get(slug))
    // Scroll depth (#207) comes with the exit beacon too, so it has its own measured views: older
    // rows and views where the post never showed have none.
    const depths = views.map(view => view.maxScroll).filter(depth => Number.isFinite(depth))
    return {
      slug,
      views: views.length,
      measured: times.length,
      medianMs: median(times),
      readRate: readMs === null ? null : share(times, ms => ms >= readMs),
      bounceRate: share(times, ms => ms < BOUNCE_MS),
      endRate: share(depths, depth => depth === 100),
      scrollMeasured: depths.length,
      referrers: countBy(views.filter(view => view.referrer), 'referrer').slice(0, TOP_POST_REFERRERS),
      // The source tag only comes with the first view of a load, as the referrer does (#215).
      topSource: countBy(views.filter(view => view.source), 'source')[0] || null,
      comments: comments && (comments.get(slug) || { approved: 0, pending: 0 })
    }
  }).sort((a, b) => b.views - a.views || newestFirst(a, b) || a.slug.localeCompare(b.slug))
}

// Map slug → { approved, pending }, from the comment rows of GET /api/admin/comments for each status.
export function commentCounts (approved, pending) {
  const counts = new Map()
  const add = (rows, status) => {
    for (const { slug } of rows) {
      if (!counts.has(slug)) counts.set(slug, { approved: 0, pending: 0 })
      counts.get(slug)[status]++
    }
  }
  add(approved, 'approved')
  add(pending, 'pending')
  return counts
}

// The visible time that counts as a read, or null without a word count.
export function readThresholdMs (words) {
  if (!Number.isFinite(words)) return null
  return Math.max(MIN_READ_MS, READ_SHARE * words / READ_WORDS_PER_MINUTE * 60 * 1000)
}

function median (values) {
  if (values.length === 0) return null
  const sorted = values.slice().sort((a, b) => a - b)
  const middle = Math.floor(sorted.length / 2)
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2
}

function share (values, test) {
  return values.length === 0 ? null : values.filter(test).length / values.length
}

// The default range: the last DEFAULT_DAYS UTC days, today included.
export function lastDays (now = new Date(), days = DEFAULT_DAYS) {
  const to = now.toISOString().slice(0, 10)
  return { from: shiftDay(to, -(days - 1)), to }
}

// The { from, to } of one of PRESETS, in UTC days, today included.
export function presetRange (preset, now = new Date()) {
  const to = now.toISOString().slice(0, 10)
  if (preset.id === 'year') return { from: to.slice(0, 4) + '-01-01', to }
  if (preset.id === 'all') return { from: FIRST_VISIT_DAY, to }
  return lastDays(now, preset.days)
}

// [{ from, to }]: the range cut into back-to-back pieces of at most `maxDays`, in order, so that every
// day is in exactly one piece.
export function splitRange (from, to, maxDays = MAX_VISIT_DAYS) {
  const days = daysBetween(from, to)
  const pieces = []
  for (let i = 0; i < days.length; i += maxDays) {
    const piece = days.slice(i, i + maxDays)
    pieces.push({ from: piece[0], to: piece.at(-1) })
  }
  return pieces
}

// The calendar heatmap (#230), from summarize's byDay. A week starts on Monday. weeks[w] holds week
// w's squares as { day, count, level, weekday }: only days inside the range, so a day outside it is
// not drawn. weekday is 0 for Monday; level is 0 with no visit, else 1 to HEAT_LEVELS by the share of
// the busiest day. months is [{ week, day }]: the column of a month label and a day of its month.
export function heatmap (byDay) {
  const most = Math.max(0, ...byDay.map(entry => entry.count))
  const weeks = []
  byDay.forEach(({ key: day, count }, i) => {
    const weekday = (new Date(day + 'T00:00:00Z').getUTCDay() + 6) % 7
    if (i === 0 || weekday === 0) weeks.push([])
    const level = count === 0 ? 0 : Math.ceil(count / most * HEAT_LEVELS)
    weeks.at(-1).push({ day, count, level, weekday })
  })
  return { weeks, months: monthLabels(weeks) }
}

// A label over each week that holds a month's first day, and one over the first week unless the next
// label sits too close to it.
function monthLabels (weeks) {
  const labels = []
  weeks.forEach((squares, week) => {
    const first = squares.find(square => square.day.endsWith('-01'))
    if (first) labels.push({ week, day: first.day })
    else if (week === 0) labels.push({ week, day: squares[0].day })
  })
  if (labels.length > 1 && labels[1].week - labels[0].week < MIN_LABEL_WEEKS) labels.shift()
  return labels
}

// The number of days in the range, both ends included; 0 when it is not a valid range.
export function dayCount (from, to) {
  const count = (Date.parse(to + 'T00:00:00Z') - Date.parse(from + 'T00:00:00Z')) / DAY_MS + 1
  return Number.isInteger(count) && count > 0 ? count : 0
}

export function daysBetween (from, to) {
  return Array.from({ length: dayCount(from, to) }, (_, i) => shiftDay(from, i))
}

function shiftDay (day, days) {
  return new Date(Date.parse(day + 'T00:00:00Z') + days * DAY_MS).toISOString().slice(0, 10)
}

// The earliest view of each visit. enterAt is an ISO time, so it sorts as a string.
function firstViews (rows) {
  const first = new Map()
  for (const row of rows) {
    const visit = row.visitId || row.id
    const seen = first.get(visit)
    if (!seen || (row.enterAt || '') < (seen.enterAt || '')) first.set(visit, row)
  }
  return [...first.values()]
}

// [{ key, count }], most first. A missing value counts as '?'.
function countBy (rows, field) {
  const counts = new Map()
  for (const row of rows) {
    const key = row[field] || '?'
    counts.set(key, (counts.get(key) || 0) + 1)
  }
  return [...counts].map(([key, count]) => ({ key, count })).sort((a, b) => b.count - a.count || a.key.localeCompare(b.key))
}
