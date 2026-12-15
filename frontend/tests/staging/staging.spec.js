import { test, expect } from '@playwright/test'
import fs from 'fs'
import path from 'path'

// Runs against `npm run build:staging` served as GitHub Pages serves it
// (playwright.staging.config.js). Not part of `npm test`, which runs the dev server.
const DIST = path.resolve(__dirname, '../../dist')

// The page itself is skipped: a deep link is answered by 404.html with status
// 404, as on GitHub Pages, and still loads the app.
function failedRequests (page) {
  const failed = []
  page.on('response', response => {
    const isPage = response.request().resourceType() === 'document'
    if (!isPage && response.status() >= 400) failed.push(response.url())
  })
  page.on('requestfailed', request => failed.push(request.url()))
  return failed
}

test('the home page loads under /CVHost/ with every asset found', async ({ page }) => {
  const failed = failedRequests(page)
  await page.goto('/CVHost/')
  await page.waitForLoadState('networkidle')
  await expect(page.locator('.face')).toBeVisible()
  expect(await page.locator('.face').evaluate(img => img.naturalWidth)).toBeGreaterThan(0)
  expect(failed).toEqual([])
})

test('a deep link loads the app on its own page', async ({ page }) => {
  await page.goto('/CVHost/projectInfos')
  await expect(page).toHaveURL(/\/CVHost\/projectInfos$/)
  await expect(page.locator('#app footer')).toBeVisible()
})

test('a page with public files finds them under the base', async ({ page }) => {
  const failed = failedRequests(page)
  await page.goto('/CVHost/qualifications')
  await page.waitForLoadState('networkidle')
  expect(failed).toEqual([])
})

test('the staging marker shows and the page asks not to be indexed', async ({ page }) => {
  await page.goto('/CVHost/')
  await expect(page.locator('[data-test="staging-mark"]')).toBeVisible()
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow')
})

test('robots.txt disallows everything and 404.html is the app', () => {
  expect(fs.readFileSync(path.join(DIST, 'robots.txt'), 'utf8')).toBe('User-agent: *\nDisallow: /\n')
  expect(fs.readFileSync(path.join(DIST, '404.html'), 'utf8'))
    .toBe(fs.readFileSync(path.join(DIST, 'index.html'), 'utf8'))
})
