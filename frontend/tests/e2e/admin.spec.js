import { test, expect } from '@playwright/test'

// The /admin page (#174) on its real code path: the tests answer /api/admin themselves, as
// tracking.spec.js does for /api/visit, and put a made-up access token where the sign-in leaves one.
// The fake of staging is checked in tests/staging/staging.spec.js.
const TOKEN = 'made-up-access-token'

// Visit a has two views, visit b one. Row 3 predates visit ids (#189) and counts as its own visit.
// Visit c is a bot. Visit a's second view comes from another country on purpose: a visit takes its
// country, browser and device from its first view.
const VISITS = [
  { id: '1', visitId: 'visit-aaaa', day: '2026-12-10', enterAt: '2026-12-10T10:00:00.000Z', path: '/', referrer: 'example.org', country: 'DE', browser: 'Firefox', os: 'Linux', device: 'desktop', bot: false },
  { id: '5', visitId: 'visit-aaaa', day: '2026-12-10', enterAt: '2026-12-10T10:01:00.000Z', path: '/news', country: 'AT', browser: 'Chrome', os: 'Linux', device: 'mobile', bot: false },
  { id: '2', visitId: 'visit-bbbb', day: '2026-12-10', enterAt: '2026-12-10T11:00:00.000Z', path: '/news', country: 'IT', browser: 'Chrome', os: 'Android', device: 'mobile', bot: false },
  { id: '3', day: '2026-12-11', enterAt: '2026-12-11T09:00:00.000Z', path: '/', referrer: 'example.org', country: 'DE', browser: 'Firefox', os: 'Linux', device: 'desktop', bot: false },
  { id: '4', visitId: 'visit-cccc', day: '2026-12-11', enterAt: '2026-12-11T10:00:00.000Z', path: '/', country: 'US', browser: 'other', os: 'other', device: 'desktop', bot: true, botReason: 'ExampleBot' }
]

function pendingComments () {
  return [
    { slug: 'sample-post', createdAt: '2026-12-10T10:00:00.000Z#aaa111', name: 'Test Person', text: 'A plain comment.', status: 'pending' },
    { slug: 'sample-post', createdAt: '2026-12-11T10:00:00.000Z#bbb222', name: 'Markup <b>Person</b>', text: 'Is <b>this</b> bold?', status: 'pending' }
  ]
}

async function signedIn (page) {
  await page.addInitScript(token => {
    sessionStorage.setItem('lg-admin-token', JSON.stringify({ accessToken: token, expiresAt: Date.now() + 3600000 }))
  }, TOKEN)
}

// Answers the four admin routes and records every call, with its Authorization header.
async function fakeAdminApi (page, { status = 200, visits = VISITS, pending = pendingComments(), approved = [] } = {}) {
  const calls = []
  await page.route('**/api/admin/**', route => {
    const request = route.request()
    const url = new URL(request.url())
    calls.push({ method: request.method(), path: url.pathname, query: url.search, auth: request.headers().authorization, body: request.postData() })
    if (status !== 200) return route.fulfill({ status, json: { error: 'unauthorized' } })
    if (url.pathname === '/api/admin/visits') return route.fulfill({ json: visits })
    if (url.pathname === '/api/admin/comments') {
      const byStatus = { pending, approved }[url.searchParams.get('status')]
      return byStatus ? route.fulfill({ json: byStatus }) : route.fulfill({ status: 400, json: { error: 'status' } })
    }
    return route.fulfill({ status: 204, body: '' })
  })
  return calls
}

test('without a sign-in the page asks for one and calls no admin route', async ({ page }) => {
  const calls = await fakeAdminApi(page)
  await page.goto('/admin')
  // The dev server loads no .env.production, so no client id is set here.
  await expect(page.locator('main')).toContainText('Sign-in is not set up')
  expect(calls).toEqual([])
})

test('shows the visits of the range, bots left out, with the token sent', async ({ page }) => {
  await signedIn(page)
  const calls = await fakeAdminApi(page)
  await page.goto('/admin')
  await page.locator('input[type="date"]').first().fill('2026-12-10')
  await page.locator('input[type="date"]').nth(1).fill('2026-12-11')
  await page.getByRole('button', { name: 'Show' }).click()

  await expect(page.locator('main .total')).toHaveText('3 visits, 4 page views, not counting 1 from bots')
  await expect(page.locator('[data-table="page"] tr').first()).toContainText('/2')
  await expect(page.locator('[data-table="page"]')).toContainText('/news2')
  await expect(page.locator('[data-table="referrer"]')).toContainText('example.org2')
  await expect(page.locator('.heat [data-day]')).toHaveCount(2)

  const visits = calls.filter(call => call.path === '/api/admin/visits')
  expect(visits.at(-1).query).toBe('?from=2026-12-10&to=2026-12-11')
  expect(calls.every(call => call.auth === 'Bearer ' + TOKEN)).toBe(true)
})

test('country, browser and device count visits, each from its first view', async ({ page }) => {
  await signedIn(page)
  await fakeAdminApi(page)
  await page.goto('/admin')
  await page.locator('input[type="date"]').first().fill('2026-12-10')
  await page.locator('input[type="date"]').nth(1).fill('2026-12-11')
  await page.getByRole('button', { name: 'Show' }).click()

  const country = page.locator('[data-table="country"] tr')
  await expect(country).toHaveCount(2)
  await expect(country.first()).toContainText('DE2')
  await expect(country.nth(1)).toContainText('IT1')
  const browser = page.locator('[data-table="browser"] tr')
  await expect(browser.first()).toContainText('Firefox2')
  await expect(browser.nth(1)).toContainText('Chrome1')
  const device = page.locator('[data-table="device"] tr')
  await expect(device.first()).toContainText('desktop2')
  await expect(device.nth(1)).toContainText('mobile1')
})

// #206. long-post has 460 words: 2 minutes at 230 a minute, so a read is 60% of that, 72 s. short-post
// has 50, about 8 s, so the 30 s floor applies and its 20 s view is no read. quiet-post's one view has
// no exit beacon. The bot view and the views with no exit beacon are left out of the time, read and
// bounce figures; a view without a beacon still counts as a view.
const POST_INDEX = [
  { slug: 'long-post', title: 'Long', date: '2026-12-01', summary: 's', words: 460, readingMinutes: 3 },
  { slug: 'short-post', title: 'Short', date: '2026-12-02', summary: 's', words: 50, readingMinutes: 1 },
  { slug: 'quiet-post', title: 'Quiet', date: '2026-12-03', summary: 's', words: 300, readingMinutes: 2 }
]
const blogView = (id, path, visibleMs, extra = {}) =>
  ({ id, visitId: 'visit-' + id, day: '2026-12-10', enterAt: '2026-12-10T10:00:00.000Z', path, country: 'DE', browser: 'Firefox', os: 'Linux', device: 'desktop', bot: false, visibleMs, ...extra })
const READING_VISITS = [
  blogView('1', '/blog/long-post', 5000, { referrer: 'example.org', maxScroll: 25 }),
  blogView('2', '/blog/long-post', 60000, { referrer: 'example.org', maxScroll: 100 }),
  blogView('3', '/blog/long-post', 80000, { referrer: 'a.example', maxScroll: 100 }),
  blogView('4', '/blog/long-post', 100000, { referrer: 'b.example', maxScroll: 100 }),
  blogView('5', '/blog/long-post', undefined, { referrer: 'c.example' }),
  blogView('6', '/blog/long-post', 1000, { bot: true, maxScroll: 100 }),
  blogView('7', '/blog/short-post', 20000),
  blogView('9', '/blog/quiet-post', undefined),
  blogView('8', '/', 2000)
]

test('the reading table gives each post its median time, read rate, bounce rate, referrers and end share', async ({ page }) => {
  await signedIn(page)
  await fakeAdminApi(page, { visits: READING_VISITS, pending: [] })
  await page.route('**/posts/index.json', route => route.fulfill({ json: POST_INDEX }))
  await page.goto('/admin')
  await page.locator('input[type="date"]').first().fill('2026-12-10')
  await page.locator('input[type="date"]').nth(1).fill('2026-12-10')
  await page.getByRole('button', { name: 'Show' }).click()

  const posts = page.locator('[data-post]')
  await expect(posts).toHaveCount(3)
  const long = page.locator('[data-post="long-post"]')
  await expect(long.locator('[data-figure="views"]')).toHaveText('5')
  // 5, 60, 80 and 100 s: the median is 70 s.
  await expect(long.locator('[data-figure="median"]')).toHaveText('1:10 (4 measured)')
  // 80 and 100 s reach 72 s.
  await expect(long.locator('[data-figure="read"]')).toHaveText('50%')
  await expect(long.locator('[data-figure="bounce"]')).toHaveText('25%')
  await expect(long.locator('[data-figure="referrers"]')).toHaveText('example.org 2, a.example 1, b.example 1')
  // Scroll depth (#207): 3 of the 4 views with one reached 100; the bot's 100 does not count.
  await expect(long.locator('[data-figure="end"]')).toHaveText('75% (4 measured)')

  const short = page.locator('[data-post="short-post"]')
  await expect(short.locator('[data-figure="median"]')).toHaveText('0:20 (1 measured)')
  await expect(short.locator('[data-figure="read"]')).toHaveText('0%')
  await expect(short.locator('[data-figure="bounce"]')).toHaveText('0%')

  const quiet = page.locator('[data-post="quiet-post"]')
  await expect(quiet.locator('[data-figure="views"]')).toHaveText('1')
  await expect(quiet.locator('[data-figure="median"]')).toHaveText('– (0 measured)')
  await expect(quiet.locator('[data-figure="read"]')).toHaveText('–')
  await expect(quiet.locator('[data-figure="bounce"]')).toHaveText('–')
  await expect(quiet.locator('[data-figure="end"]')).toHaveText('– (0 measured)')
  await expect(quiet.locator('[data-figure="referrers"]')).toHaveText('None')
})

// #215: the ?from= tag. Visit 1 has a second view that carries none, as tracking.js sends it, and
// visit 3 came without a tag. The bot's tag is not counted.
const SOURCE_VISITS = [
  blogView('1', '/blog/long-post', 5000, { source: 'hn' }),
  blogView('1b', '/blog/short-post', 5000, { visitId: 'visit-1', enterAt: '2026-12-10T10:05:00.000Z' }),
  blogView('2', '/blog/long-post', 5000, { source: 'hn' }),
  blogView('3', '/blog/long-post', 5000),
  blogView('4', '/blog/long-post', 5000, { source: 'reddit-claudeai' }),
  blogView('5', '/blog/long-post', 5000, { source: 'spam', bot: true })
]

test('the sources table counts visits by their from tag, and each post names its top source', async ({ page }) => {
  await signedIn(page)
  await fakeAdminApi(page, { visits: SOURCE_VISITS, pending: [] })
  await page.route('**/posts/index.json', route => route.fulfill({ json: POST_INDEX }))
  await page.goto('/admin')
  await page.locator('input[type="date"]').first().fill('2026-12-10')
  await page.locator('input[type="date"]').nth(1).fill('2026-12-10')
  await page.getByRole('button', { name: 'Show' }).click()

  const rows = page.locator('[data-table="source"] tr')
  await expect(rows).toHaveCount(3)
  await expect(rows.nth(0)).toContainText('hn2')
  await expect(rows.filter({ hasText: 'reddit-claudeai' })).toContainText('reddit-claudeai1')
  await expect(rows.filter({ hasText: '–' })).toContainText('–1')
  await expect(page.locator('[data-post="long-post"] [data-figure="source"]')).toHaveText('hn 2')
  await expect(page.locator('[data-post="short-post"] [data-figure="source"]')).toHaveText('None')
})

// #211: comments of all time, approved and pending apart. talked-post has comments and no view in the
// range, and still gets a card; short-post has views and no comment.
const comment = (slug, id, status) => ({ slug, createdAt: '2026-11-0' + id + 'T10:00:00.000Z#' + id, name: 'Test Person', text: 'A comment.', status })

test('the reading table counts each post\'s comments, approved and pending apart', async ({ page }) => {
  await signedIn(page)
  await fakeAdminApi(page, {
    visits: READING_VISITS,
    approved: [comment('long-post', '1', 'approved'), comment('long-post', '2', 'approved'), comment('talked-post', '3', 'approved')],
    pending: [comment('long-post', '4', 'pending')]
  })
  await page.route('**/posts/index.json', route => route.fulfill({ json: POST_INDEX }))
  await page.goto('/admin')
  await page.locator('input[type="date"]').first().fill('2026-12-10')
  await page.locator('input[type="date"]').nth(1).fill('2026-12-10')
  await page.getByRole('button', { name: 'Show' }).click()

  await expect(page.locator('[data-post]')).toHaveCount(4)
  await expect(page.locator('[data-post="long-post"] [data-figure="comments"]')).toHaveText('2 (+1 pending)')
  await expect(page.locator('[data-post="short-post"] [data-figure="comments"]')).toHaveText('0')
  const talked = page.locator('[data-post="talked-post"]')
  await expect(talked.locator('[data-figure="views"]')).toHaveText('0')
  await expect(talked.locator('[data-figure="comments"]')).toHaveText('1')

  // An approval moves the comment from pending to approved at once.
  await page.locator('main .comment').getByRole('button', { name: 'Approve' }).click()
  await expect(page.locator('[data-post="long-post"] [data-figure="comments"]')).toHaveText('3')
})

// #229: a post in the index with no view in the range still gets a card. Posts with equal views come
// newest first: quiet-post and short-post have one view each, new-post and an-old-post none. By name
// alone an-old-post would come first.
test('the reading table lists every post in the index, also without views, newest first on a tie', async ({ page }) => {
  await signedIn(page)
  await fakeAdminApi(page, { visits: READING_VISITS, pending: [] })
  const index = [
    { slug: 'new-post', title: 'New', date: '2026-12-20', summary: 's', words: 300, readingMinutes: 2 },
    ...POST_INDEX,
    { slug: 'an-old-post', title: 'Old', date: '2026-11-01', summary: 's', words: 300, readingMinutes: 2 }
  ]
  await page.route('**/posts/index.json', route => route.fulfill({ json: index }))
  await page.goto('/admin')
  await page.locator('input[type="date"]').first().fill('2026-12-10')
  await page.locator('input[type="date"]').nth(1).fill('2026-12-10')
  await page.getByRole('button', { name: 'Show' }).click()

  const posts = page.locator('[data-post]')
  await expect(posts).toHaveCount(5)
  expect(await posts.evaluateAll(cards => cards.map(card => card.dataset.post)))
    .toEqual(['long-post', 'quiet-post', 'short-post', 'new-post', 'an-old-post'])
  const unseen = page.locator('[data-post="new-post"]')
  await expect(unseen.locator('[data-figure="views"]')).toHaveText('0')
  await expect(unseen.locator('[data-figure="median"]')).toHaveText('– (0 measured)')
  await expect(unseen.locator('[data-figure="read"]')).toHaveText('–')
  await expect(unseen.locator('[data-figure="bounce"]')).toHaveText('–')
  await expect(unseen.locator('[data-figure="end"]')).toHaveText('– (0 measured)')
})

test('the reading table fits a 320px screen', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 })
  await signedIn(page)
  await fakeAdminApi(page, { visits: READING_VISITS, pending: [] })
  await page.route('**/posts/index.json', route => route.fulfill({ json: POST_INDEX }))
  await page.goto('/admin')
  await page.locator('input[type="date"]').first().fill('2026-12-10')
  await page.locator('input[type="date"]').nth(1).fill('2026-12-10')
  await page.getByRole('button', { name: 'Show' }).click()
  await expect(page.locator('[data-post]')).toHaveCount(3)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
})

test('a range that ends before it starts is refused before any call', async ({ page }) => {
  await signedIn(page)
  const calls = await fakeAdminApi(page)
  await page.goto('/admin')
  await expect(page.locator('main .total')).toBeVisible()
  const before = calls.length
  await page.locator('input[type="date"]').first().fill('2026-12-10')
  await page.locator('input[type="date"]').nth(1).fill('2026-12-09')
  await page.getByRole('button', { name: 'Show' }).click()
  await expect(page.locator('main')).toContainText('The end date is before the start date.')
  expect(calls.length).toBe(before)
})

// #230. One made-up view per requested day, with its own visit id, so the total counts the days the
// requests covered: a missing day or one asked twice changes it.
function oneViewPerDay (url) {
  const from = Date.parse(url.searchParams.get('from'))
  const count = daysIn([url.searchParams.get('from'), url.searchParams.get('to')])
  return Array.from({ length: count }, (_, i) => {
    const key = new Date(from + i * dayMs).toISOString().slice(0, 10)
    return { id: key, visitId: 'visit-' + key, day: key, enterAt: key + 'T10:00:00.000Z', path: '/', country: 'DE', browser: 'Firefox', os: 'Linux', device: 'desktop', bot: false }
  })
}

async function perDayApi (page, { failFrom } = {}) {
  const ranges = []
  await page.route('**/api/admin/**', route => {
    const url = new URL(route.request().url())
    if (url.pathname !== '/api/admin/visits') return route.fulfill({ json: [] })
    ranges.push([url.searchParams.get('from'), url.searchParams.get('to')])
    if (url.searchParams.get('from') === failFrom) return route.fulfill({ status: 500, json: { error: 'boom' } })
    return route.fulfill({ json: oneViewPerDay(url) })
  })
  return ranges
}

const dayMs = 24 * 60 * 60 * 1000
const daysIn = ([from, to]) => (Date.parse(to) - Date.parse(from)) / dayMs + 1

// 2027-03-10: "this year" is 2027-01-01 on, and all time starts on FIRST_VISIT_DAY, 2026-12-16.
const PRESET_RANGES = [
  ['7 days', '2027-03-04', 7],
  ['30 days', '2027-02-09', 30],
  ['90 days', '2026-12-11', 90],
  ['This year', '2027-01-01', 69],
  ['All time', '2026-12-16', 85]
]

for (const [name, from, days] of PRESET_RANGES) {
  test(`the preset ${name} loads its range at once and is marked`, async ({ page }) => {
    await page.clock.setFixedTime(new Date('2027-03-10T12:00:00Z'))
    await signedIn(page)
    const ranges = await perDayApi(page)
    await page.goto('/admin')
    await expect(page.locator('main .total')).toBeVisible()
    await page.getByRole('button', { name }).click()

    await expect(page.locator('main .total')).toContainText(days + ' visits, ' + days + ' page views')
    await expect(page.locator('input[type="date"]').first()).toHaveValue(from)
    await expect(page.locator('input[type="date"]').nth(1)).toHaveValue('2027-03-10')
    await expect(page.locator('[aria-pressed="true"]')).toHaveText(name)
    await expect(page.locator('.heat [data-day]')).toHaveCount(days)
    // A hand-edited range marks no preset.
    await page.locator('input[type="date"]').first().fill('2027-03-01')
    await expect(page.locator('[aria-pressed="true"]')).toHaveCount(0)
    expect(ranges.every(range => daysIn(range) <= 31)).toBe(true)
  })
}

test('a range over 31 days goes out in pieces of at most 31, with no day missing or twice', async ({ page }) => {
  await signedIn(page)
  const ranges = await perDayApi(page)
  await page.goto('/admin')
  await expect(page.locator('main .total')).toBeVisible()
  ranges.length = 0
  await page.locator('input[type="date"]').first().fill('2026-01-15')
  await page.locator('input[type="date"]').nth(1).fill('2026-04-30')
  await page.getByRole('button', { name: 'Show' }).click()

  // 2026-01-15 to 2026-04-30 is 106 days.
  await expect(page.locator('main .total')).toContainText('106 visits, 106 page views')
  const sorted = ranges.slice().sort()
  expect(sorted).toEqual([
    ['2026-01-15', '2026-02-14'],
    ['2026-02-15', '2026-03-17'],
    ['2026-03-18', '2026-04-17'],
    ['2026-04-18', '2026-04-30']
  ])
  await expect(page.locator('.heat [data-day]')).toHaveCount(106)
})

test('one failed piece shows the load error and no numbers', async ({ page }) => {
  await signedIn(page)
  await perDayApi(page, { failFrom: '2026-02-15' })
  await page.goto('/admin')
  await expect(page.locator('main .total')).toBeVisible()
  await page.locator('input[type="date"]').first().fill('2026-01-15')
  await page.locator('input[type="date"]').nth(1).fill('2026-04-30')
  await page.getByRole('button', { name: 'Show' }).click()

  await expect(page.locator('main')).toContainText('Loading failed. Please try again.')
  await expect(page.locator('main .total')).toHaveCount(0)
  await expect(page.locator('.heat')).toHaveCount(0)
  await expect(page.locator('[data-table]')).toHaveCount(0)
})

test('the heatmap draws one square per day of the range, with labels, legend and a readout', async ({ page }) => {
  await signedIn(page)
  await fakeAdminApi(page)
  await page.goto('/admin')
  // Sunday 2026-11-29 to Thursday 2026-12-10: three week columns, of which the first holds one day.
  await page.locator('input[type="date"]').first().fill('2026-11-29')
  await page.locator('input[type="date"]').nth(1).fill('2026-12-10')
  await page.getByRole('button', { name: 'Show' }).click()

  const squares = page.locator('.heat [data-day]')
  await expect(squares).toHaveCount(12)
  // VISITS has 2 people on 2026-12-10 and none on the other days of this range.
  const busy = page.locator('.heat [data-day="2026-12-10"]')
  await expect(busy).toHaveAttribute('data-level', '4')
  await expect(busy).toHaveAttribute('aria-label', 'Thu, 10 Dec 2026: 2 visits')
  await expect(page.locator('.heat [data-day="2026-12-01"]')).toHaveAttribute('data-level', '0')
  await expect(page.locator('.heat [data-day="2026-12-01"]')).toHaveAttribute('aria-label', 'Tue, 1 Dec 2026: 0 visits')
  // The first week's label makes room for December's, one column later.
  await expect(page.locator('.heat-month')).toHaveText(['Dec'])
  await expect(page.locator('.heat-weekday')).toHaveText(['Mon', 'Wed', 'Fri'])
  await expect(page.locator('.heat-legend .heat-day')).toHaveCount(5)
  await expect(page.locator('.heat-legend')).toContainText('Less')

  // Tap, keyboard focus and the arrow keys all name the day below the map.
  await busy.click()
  await expect(page.locator('.heat-shown')).toHaveText('Thu, 10 Dec 2026: 2 visits')
  await page.keyboard.press('ArrowUp')
  await expect(page.locator('.heat-shown')).toHaveText('Wed, 9 Dec 2026: 0 visits')
  await page.keyboard.press('ArrowLeft')
  await expect(page.locator('.heat-shown')).toHaveText('Wed, 2 Dec 2026: 0 visits')
  await expect(page.locator('.heat [tabindex="0"]')).toHaveCount(1)
})

test('a long heatmap scrolls inside its card on a 320px screen', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 })
  await signedIn(page)
  await perDayApi(page)
  await page.goto('/admin')
  await page.locator('input[type="date"]').first().fill('2026-01-01')
  await page.locator('input[type="date"]').nth(1).fill('2026-12-31')
  await page.getByRole('button', { name: 'Show' }).click()
  await expect(page.locator('.heat [data-day]')).toHaveCount(365)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  const scroll = page.locator('.heat-scroll')
  expect(await scroll.evaluate(el => el.scrollWidth > el.clientWidth)).toBe(true)
})

test('a comment holding <b> shows as text, and approve and reject take it off the list', async ({ page }) => {
  await signedIn(page)
  const calls = await fakeAdminApi(page)
  await page.goto('/admin')
  const comments = page.locator('main .comment')
  await expect(comments).toHaveCount(2)

  const markup = comments.nth(1)
  await expect(markup.locator('.comment-name')).toHaveText('Markup <b>Person</b>')
  await expect(markup.locator('.comment-text')).toHaveText('Is <b>this</b> bold?')
  await expect(markup.locator('b')).toHaveCount(0)

  await comments.first().getByRole('button', { name: 'Approve' }).click()
  await expect(comments).toHaveCount(1)
  await comments.first().getByRole('button', { name: 'Reject' }).click()
  await expect(comments).toHaveCount(0)
  await expect(page.locator('main')).toContainText('No comment is waiting.')

  const decisions = calls.filter(call => call.method === 'POST').map(call => [call.path, JSON.parse(call.body)])
  expect(decisions).toEqual([
    ['/api/admin/comments/approve', { slug: 'sample-post', createdAt: '2026-12-10T10:00:00.000Z#aaa111' }],
    ['/api/admin/comments/reject', { slug: 'sample-post', createdAt: '2026-12-11T10:00:00.000Z#bbb222' }]
  ])
})

// #213: the rule that held a comment back shows beside it; a comment from before then has none.
test('a held comment shows the rule that held it, and approving it sends only its id', async ({ page }) => {
  await signedIn(page)
  const [plain, markup] = pendingComments()
  const calls = await fakeAdminApi(page, { pending: [{ ...plain, holdReason: 'link' }, markup] })
  await page.goto('/admin')
  const comments = page.locator('main .comment')
  await expect(comments).toHaveCount(2)
  await expect(comments.first().locator('.comment-reason')).toHaveText('Held back: a link')
  await expect(comments.nth(1).locator('.comment-reason')).toHaveCount(0)

  await comments.first().getByRole('button', { name: 'Approve' }).click()
  await expect(comments).toHaveCount(1)
  const approve = calls.find(call => call.method === 'POST')
  expect(JSON.parse(approve.body)).toEqual({ slug: plain.slug, createdAt: plain.createdAt })
})

test('a 401 drops the token from the tab', async ({ page }) => {
  await signedIn(page)
  await fakeAdminApi(page, { status: 401 })
  await page.goto('/admin')
  await expect(page.locator('main')).toContainText('The session has ended')
  expect(await page.evaluate(() => sessionStorage.getItem('lg-admin-token'))).toBeNull()
})

// #188: a signed-in owner opts this browser out of the visit count.
test('a signed-in /admin sets the tracking opt-out', async ({ page }) => {
  await signedIn(page)
  await fakeAdminApi(page)
  await page.goto('/admin')
  await expect(page.locator('main .comment')).toHaveCount(2)
  expect(await page.evaluate(() => localStorage.getItem('lg-notrack'))).toBe('1')
})

test('/admin without a sign-in leaves the tracking opt-out unset', async ({ page }) => {
  await fakeAdminApi(page)
  await page.goto('/admin')
  await expect(page.locator('main')).toContainText('Sign-in is not set up')
  expect(await page.evaluate(() => localStorage.getItem('lg-notrack'))).toBeNull()
})

test('/admin has noindex, and the next page does not', async ({ page }) => {
  await page.goto('/admin')
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow')
  // A click, not a reload: the router must take the tag away again.
  await page.locator('nav.links a[href="/news"]').click()
  await expect(page).toHaveURL(/\/news$/)
  await expect(page.locator('meta[name="robots"]')).toHaveCount(0)
})

test('no menu and no footer links to /admin', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('#app footer')).toBeVisible()
  await expect(page.locator('a[href$="/admin"]')).toHaveCount(0)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.locator('.v-app-bar-nav-icon').click()
  await expect(page.locator('.v-navigation-drawer a').first()).toBeVisible()
  await expect(page.locator('a[href$="/admin"]')).toHaveCount(0)
})

// Only the sign-in writes the admin keys. (vue-router 5 keeps its own `vue-router:scroll` key there on
// every page, which is not this page's doing.)
test('pages other than /admin store no admin key', async ({ page }) => {
  await page.goto('/')
  await page.goto('/blog')
  await expect(page.locator('main .lg-page').first()).toBeVisible()
  expect(await page.evaluate(() => Object.keys(sessionStorage).filter(key => key.startsWith('lg-admin')))).toEqual([])
})
