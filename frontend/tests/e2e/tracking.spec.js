import { test, expect } from '@playwright/test'

// Playwright's browser reports navigator.webdriver, and the site sends nothing to such a browser.
// These tests pose as a person's browser, and answer /api themselves: no backend runs in tests.
async function recordBeacons (page) {
  const beacons = []
  await page.addInitScript(() => {
    Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false })
  })
  await page.route('**/api/visit/*', async route => {
    const request = route.request()
    beacons.push({ kind: request.url().split('/').pop(), body: JSON.parse(request.postData()) })
    await route.fulfill({ status: 204 })
  })
  return beacons
}

test('a navigation ends one view and starts the next', async ({ page }) => {
  const beacons = await recordBeacons(page)
  await page.goto('/news')
  await expect.poll(() => beacons.length).toBe(1)

  await page.locator('nav.links a[href="/blog"]').click()
  await expect.poll(() => beacons.length).toBe(3)

  const [first, exit, second] = beacons
  // Exact keys: the Lambda answers 400 to any field it does not know.
  expect(first.kind).toBe('enter')
  expect(Object.keys(first.body).sort()).toEqual(['id', 'path', 'visitId'])
  expect(first.body.path).toBe('/news')
  expect(first.body.id).toMatch(/^[A-Za-z0-9-]{8,64}$/)
  expect(exit.kind).toBe('exit')
  expect(Object.keys(exit.body).sort()).toEqual(['id', 'visibleMs'])
  expect(exit.body.id).toBe(first.body.id)
  expect(Number.isInteger(exit.body.visibleMs)).toBe(true)
  expect(second).toEqual({ kind: 'enter', body: { id: second.body.id, path: '/blog', visitId: first.body.visitId } })
  expect(second.body.id).not.toBe(first.body.id)
})

// The ?from= tag of a shared link (#215): the first view of a load only, and only a plain tag.
test('a valid from tag goes with the first view only, and the path keeps no query', async ({ page }) => {
  const beacons = await recordBeacons(page)
  await page.goto('/news?from=reddit-claudeai&utm_source=x')
  await expect.poll(() => beacons.length).toBe(1)
  expect(beacons[0].body).toEqual({ id: expect.any(String), path: '/news', visitId: expect.any(String), from: 'reddit-claudeai' })

  await page.locator('nav.links a[href="/blog"]').click()
  await expect.poll(() => beacons.length).toBe(3)
  expect(Object.keys(beacons[2].body).sort()).toEqual(['id', 'path', 'visitId'])
})

for (const tag of ['HN', 'a%20b', 'x'.repeat(33), '', 'hn%3Cscript%3E']) {
  test(`an invalid from tag "${tag}" is not sent`, async ({ page }) => {
    const beacons = await recordBeacons(page)
    await page.goto(`/news?from=${tag}`)
    await expect.poll(() => beacons.length).toBe(1)
    expect(Object.keys(beacons[0].body).sort()).toEqual(['id', 'path', 'visitId'])
  })
}

test('a blog post opened with a from tag still renders', async ({ page }) => {
  const beacons = await recordBeacons(page)
  await page.goto('/blog/sounds-like-me-spirit?from=hn')
  await expect(page.locator('article')).toBeVisible()
  await expect.poll(() => beacons.length).toBe(1)
  expect(beacons[0].body).toMatchObject({ path: '/blog/sounds-like-me-spirit', from: 'hn' })
})

// The browser's own visibility cannot be switched from a test, so the page is told it changed.
async function setVisibility (page, state) {
  await page.evaluate(value => {
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => value })
    document.dispatchEvent(new Event('visibilitychange'))
  }, state)
}

// A visit is one page load (#189): the visit id lives in a variable, so only a reload changes it.
test('the views of one page load share a visit id, and a reload starts a new visit', async ({ page }) => {
  const beacons = await recordBeacons(page)
  await page.goto('/news')
  await expect.poll(() => beacons.length).toBe(1)
  await page.locator('nav.links a[href="/blog"]').click()
  await expect.poll(() => beacons.length).toBe(3)
  const [first, , second] = beacons
  expect(first.body.visitId).toMatch(/^[A-Za-z0-9-]{8,64}$/)
  expect(second.body.visitId).toBe(first.body.visitId)

  await page.reload()
  const enters = () => beacons.filter(beacon => beacon.kind === 'enter')
  await expect.poll(() => enters().length).toBe(3)
  expect(enters()[2].body.path).toBe('/blog')
  expect(enters()[2].body.visitId).toMatch(/^[A-Za-z0-9-]{8,64}$/)
  expect(enters()[2].body.visitId).not.toBe(first.body.visitId)
})

test('hiding the tab ends the view, and coming back starts a new one', async ({ page }) => {
  const beacons = await recordBeacons(page)
  await page.goto('/news')
  await expect.poll(() => beacons.length).toBe(1)

  await setVisibility(page, 'hidden')
  await expect.poll(() => beacons.length).toBe(2)
  expect(beacons[1]).toEqual({ kind: 'exit', body: { id: beacons[0].body.id, visibleMs: expect.any(Number) } })

  await setVisibility(page, 'visible')
  await expect.poll(() => beacons.length).toBe(3)
  expect(beacons[2].body).toEqual({ id: expect.any(String), path: '/news', visitId: beacons[0].body.visitId })
  expect(beacons[2].body.id).not.toBe(beacons[0].body.id)
})

test('a tab opened in the background starts its view when it comes to the front', async ({ page }) => {
  const beacons = await recordBeacons(page)
  await page.addInitScript(() => {
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' })
  })
  await page.goto('/news')
  await expect(page.locator('main .lg-page').first()).toBeVisible()
  await page.waitForTimeout(500)
  expect(beacons).toEqual([])

  await setVisibility(page, 'visible')
  await expect.poll(() => beacons.length).toBe(1)
  expect(beacons[0]).toMatchObject({ kind: 'enter', body: { path: '/news' } })
})

// Scroll depth (#207): blog posts only, the deepest quarter of the article reached, never lowered.
test('a blog post view sends the deepest quarter of the article that was on screen', async ({ page }) => {
  const beacons = await recordBeacons(page)
  await page.setViewportSize({ width: 390, height: 500 })
  await page.goto('/blog/sounds-like-me-spirit')
  const article = page.locator('article')
  await expect(article).toBeVisible()
  await expect.poll(() => beacons.length).toBe(1)

  await setVisibility(page, 'hidden')
  await expect.poll(() => beacons.length).toBe(2)
  expect(Object.keys(beacons[1].body).sort()).toEqual(['id', 'maxScroll', 'visibleMs'])
  expect([0, 25, 50, 75]).toContain(beacons[1].body.maxScroll)

  await setVisibility(page, 'visible')
  await expect.poll(() => beacons.length).toBe(3)
  // The scroll event fires with the next frame: wait for it, or the jump back up comes first.
  await page.evaluate(() => new Promise(resolve => {
    window.addEventListener('scroll', () => resolve(), { once: true })
    const box = document.querySelector('article').getBoundingClientRect()
    window.scrollTo(0, window.scrollY + box.bottom - window.innerHeight + 1)
  }))
  await page.evaluate(() => window.scrollTo(0, 0))
  await setVisibility(page, 'hidden')
  await expect.poll(() => beacons.length).toBe(4)
  expect(beacons[3].body).toEqual({ id: beacons[2].body.id, visibleMs: expect.any(Number), maxScroll: 100 })
})

// A 0 must mean a post was on screen and not read, so an address with no post sends no depth.
test('a blog address with no post sends no scroll depth', async ({ page }) => {
  const beacons = await recordBeacons(page)
  await page.goto('/blog/no-such-post')
  await expect(page.getByText('There is no post at this address')).toBeVisible()
  await expect.poll(() => beacons.length).toBe(1)

  await setVisibility(page, 'hidden')
  await expect.poll(() => beacons.length).toBe(2)
  expect(Object.keys(beacons[1].body).sort()).toEqual(['id', 'visibleMs'])
})

test('nothing is sent with lg-notrack set', async ({ page }) => {
  const beacons = await recordBeacons(page)
  await page.addInitScript(() => localStorage.setItem('lg-notrack', '1'))
  await page.goto('/news')
  await page.locator('nav.links a[href="/blog"]').click()
  await expect(page).toHaveURL(/\/blog$/)
  await page.waitForTimeout(500)
  expect(beacons).toEqual([])
})

test('nothing is sent to an automated browser', async ({ page }) => {
  const beacons = []
  await page.route('**/api/visit/*', async route => {
    beacons.push(route.request().url())
    await route.fulfill({ status: 204 })
  })
  await page.goto('/news')
  await page.locator('nav.links a[href="/blog"]').click()
  await expect(page).toHaveURL(/\/blog$/)
  await page.waitForTimeout(500)
  expect(beacons).toEqual([])
})
