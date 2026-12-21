import { test, expect } from '@playwright/test'
import fs from 'fs'
import path from 'path'
import { POSTS_DIR, readPosts } from '../../blog'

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

function apiRequests (page) {
  const calls = []
  page.on('request', request => { if (request.url().includes('/api/')) calls.push(request.url()) })
  return calls
}

// Pages has no /api, so the staging copy talks to the in-browser fake instead (#146,
// frontend/CLAUDE.md, Staging build). Names and texts are made up.
test('a blog post shows sample comments, a sent one appears at once, and nothing calls /api', async ({ page }) => {
  const apiCalls = apiRequests(page)
  await page.goto('/CVHost/blog/' + readPosts(POSTS_DIR)[0].slug)
  const comments = page.locator('main .comment')
  await expect(comments.first()).toBeVisible()
  const samples = await comments.count()
  await expect(page.locator('main .comments-demo')).toBeVisible()

  const form = page.locator('main .comment-form')
  await form.getByLabel('Name').fill('  Max  ')
  await form.getByLabel('Comment').fill('A made-up comment.')
  await form.getByRole('button', { name: 'Send' }).click()

  await expect(comments).toHaveCount(samples + 1)
  await expect(comments.last().locator('.comment-name')).toHaveText('Max')
  await expect(comments.last().locator('.comment-text')).toHaveText('A made-up comment.')
  // The fake applies the Lambda's rules (#213), and this comment matches none of them.
  await expect(page.locator('main .comments-sent')).toHaveText('Thank you. Your comment is published.')
  await page.waitForLoadState('networkidle')
  expect(apiCalls).toEqual([])
})

test('a comment with a link waits for review, and /admin lists it with the rule', async ({ page }) => {
  await page.goto('/CVHost/blog/' + readPosts(POSTS_DIR)[0].slug)
  const comments = page.locator('main .comment')
  await expect(comments.first()).toBeVisible()
  const samples = await comments.count()

  const form = page.locator('main .comment-form')
  await form.getByLabel('Name').fill('Max')
  await form.getByLabel('Comment').fill('My notes are at www.max.example.test')
  await form.getByRole('button', { name: 'Send' }).click()

  await expect(page.locator('main .comments-sent')).toHaveText('Thank you. Your comment is waiting for review, and will appear here once I have approved it.')
  await expect(comments).toHaveCount(samples)

  // The fake lives in this tab's memory, so the move to /admin goes through the router, not a reload.
  await page.evaluate(() => window.history.pushState({}, '', '/CVHost/admin'))
  await page.evaluate(() => window.dispatchEvent(new PopStateEvent('popstate')))
  const held = page.locator('main .comment').filter({ hasText: 'My notes are at www.max.example.test' })
  await expect(held.locator('.comment-reason')).toHaveText('Held back: a link')
})

test('a comment that fills the honeypot is dropped silently, as the Lambda does', async ({ page }) => {
  await page.goto('/CVHost/blog/' + readPosts(POSTS_DIR)[0].slug)
  const comments = page.locator('main .comment')
  await expect(comments.first()).toBeVisible()
  const samples = await comments.count()

  await page.locator('main .comment-form input[name="website"]').fill('https://spam.example')
  const form = page.locator('main .comment-form')
  await form.getByLabel('Name').fill('Bot')
  await form.getByLabel('Comment').fill('Buy now')
  await form.getByRole('button', { name: 'Send' }).click()

  await expect(form).toHaveCount(0)
  await expect(comments).toHaveCount(samples)
})

test('the tracking beacons go to the console, not to /api', async ({ page }) => {
  // Playwright's browser reports navigator.webdriver, which turns tracking off: pose as a person.
  await page.addInitScript(() => {
    Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false })
  })
  const apiCalls = apiRequests(page)
  const logged = []
  page.on('console', message => { if (message.type() === 'info' && message.text().startsWith('[fake /api]')) logged.push(message.text()) })

  await page.goto('/CVHost/news')
  await expect.poll(() => logged.length).toBe(1)
  await page.locator('nav.links a[href="/CVHost/blog"]').click()
  await expect.poll(() => logged.length).toBe(3)

  expect(logged[0]).toContain('/api/visit/enter')
  expect(logged[1]).toContain('/api/visit/exit')
  expect(logged[2]).toContain('/api/visit/enter')
  expect(apiCalls).toEqual([])
})

// A blog post loads its JSON under the base. Until the placeholder post went (#179), this test also
// loaded its image; no post has one now, so the base in an image path is checked in blog.spec.js.
test('a blog post loads under the base', async ({ page }) => {
  const failed = failedRequests(page)
  const [post] = readPosts(POSTS_DIR)
  await page.goto('/CVHost/blog/' + post.slug)
  await expect(page.locator('main .article-title')).toHaveText(post.title)
  expect(failed).toEqual([])
})

test('the staging marker shows and the page asks not to be indexed', async ({ page }) => {
  await page.goto('/CVHost/')
  await expect(page.locator('[data-test="staging-mark"]')).toBeVisible()
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow')
})

// /admin on staging (#174): the fake answers /api/admin, and the page skips the Cognito sign-in.
test('/admin shows sample visits and comments, and moderating changes the list', async ({ page }) => {
  const apiCalls = apiRequests(page)
  await page.goto('/CVHost/admin')
  await expect(page.locator('main .total')).toBeVisible()
  await expect(page.locator('[data-table="day"] tr')).toHaveCount(7)
  // #206: the sample blog views carry visibleMs, and the post index loads under the base.
  await expect(page.locator('[data-post] [data-figure="read"]').first()).toHaveText(/\d+%/)
  // #211: the fake's comments fall on several posts, one of them with no views.
  await expect(page.locator('[data-post="sounds-like-me-spirit"] [data-figure="comments"]')).toHaveText('2 (+1 pending)')
  await expect(page.locator('[data-post="placeholder"] [data-figure="comments"]')).toHaveText('1 (+1 pending)')
  const comments = page.locator('main .comment')
  await expect(comments).toHaveCount(2)
  await expect(comments.nth(1).locator('.comment-text')).toHaveText('Is <b>this</b> bold?')
  await expect(comments.nth(1).locator('b')).toHaveCount(0)

  await comments.first().getByRole('button', { name: 'Approve' }).click()
  await expect(comments).toHaveCount(1)
  await comments.first().getByRole('button', { name: 'Reject' }).click()
  await expect(comments).toHaveCount(0)
  // index.html's own tag, not a second one from the router.
  await expect(page.locator('meta[name="robots"]')).toHaveCount(1)
  expect(apiCalls).toEqual([])
})

test('robots.txt disallows everything and 404.html is the app', () => {
  expect(fs.readFileSync(path.join(DIST, 'robots.txt'), 'utf8')).toBe('User-agent: *\nDisallow: /\n')
  expect(fs.readFileSync(path.join(DIST, '404.html'), 'utf8'))
    .toBe(fs.readFileSync(path.join(DIST, 'index.html'), 'utf8'))
})
