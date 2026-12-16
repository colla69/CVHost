// Turns the raw visit rows of GET /api/admin/visits into the admin page's tables (#174). A row has
// the fields infra/CLAUDE.md lists: visitId, path, day, referrer, country, browser, os, device, lang, bot.
// Bot visits are left out of every count and only counted themselves, since a dashboard about people
// is what the owner reads.

// The Lambda's limit on one range (MAX_VISIT_DAYS in infra/lambda/api/app.mjs).
export const MAX_VISIT_DAYS = 31
export const DEFAULT_DAYS = 7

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
    byCountry: countBy(visits, 'country'),
    byBrowser: countBy(visits, 'browser'),
    byDevice: countBy(visits, 'device')
  }
}

// The default range: the last DEFAULT_DAYS UTC days, today included.
export function lastDays (now = new Date()) {
  const to = now.toISOString().slice(0, 10)
  return { from: shiftDay(to, -(DEFAULT_DAYS - 1)), to }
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
