/* eslint-env browser */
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
  expect(first).toMatchObject({ kind: 'enter', body: { path: '/news' } })
  expect(first.body.id).toMatch(/^[A-Za-z0-9-]{8,64}$/)
  expect(exit.kind).toBe('exit')
  expect(exit.body.id).toBe(first.body.id)
  expect(Number.isInteger(exit.body.visibleMs)).toBe(true)
  expect(second).toMatchObject({ kind: 'enter', body: { path: '/blog' } })
  expect(second.body.id).not.toBe(first.body.id)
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
