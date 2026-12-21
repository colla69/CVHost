import { test, expect } from '@playwright/test'
import { POSTS_DIR, readPosts } from '../../blog'
import { MAX_NAME, MAX_TEXT } from '../../src/blog/comments'
import { recordProblems, savedLanguage } from './helpers'

// Comments under a blog post (#125), live at once unless a rule holds them back (#213). /api exists only behind CloudFront, so every test
// answers its requests itself. Names and texts are made up.
const first = readPosts(POSTS_DIR)[0]
const API = '**/api/comments*'

function answerList (page, comments) {
  return page.route(API, route => route.request().method() === 'GET'
    ? route.fulfill({ json: comments })
    : route.fallback())
}

const PUBLISHED = 'Thank you. Your comment is published.'
const HELD = 'Thank you. Your comment is waiting for review, and will appear here once I have approved it.'

// Records every POST body and answers it like the Lambda does: 'approved' when no rule held the
// comment (#213), 'pending' when one did, or 500 for an error.
function answerPosts (page, answer = 'approved') {
  const sent = []
  page.route(API, route => {
    if (route.request().method() !== 'POST') return route.fallback()
    sent.push(route.request().postDataJSON())
    return answer === 500
      ? route.fulfill({ status: 500, json: { error: 'internal error' } })
      : route.fulfill({ status: 202, json: { status: answer } })
  })
  return sent
}

// Answers each GET with the next list, the last one again after that, and counts the GETs.
function answerLists (page, lists) {
  const gets = { count: 0 }
  page.route(API, route => route.request().method() === 'GET'
    ? route.fulfill({ json: lists[Math.min(gets.count++, lists.length - 1)] })
    : route.fallback())
  return gets
}

async function fillForm (page, name, text) {
  const form = page.locator('main .comment-form')
  await form.getByLabel('Name').fill(name)
  await form.getByLabel('Comment').fill(text)
  return form
}

test('approved comments load for the post and show as plain text', async ({ page }) => {
  const requested = []
  page.on('request', request => { if (request.url().includes('/api/comments')) requested.push(request.url()) })
  await answerList(page, [
    { name: 'Erika Muster', text: 'First line\n<b>not bold</b>', createdAt: '2026-12-01T08:00:00.000Z' },
    { name: 'Max', text: 'Thanks.', createdAt: '2026-12-02T09:30:00.000Z' }
  ])
  await page.goto(`/blog/${first.slug}`)

  const comments = page.locator('main .comment')
  await expect(comments).toHaveCount(2)
  await expect(comments.locator('.comment-name')).toHaveText(['Erika Muster', 'Max'])
  await expect(comments.first().locator('.comment-date')).toHaveText('1 December 2026')
  // The markup arrives as text: no element is built from it.
  await expect(comments.first().locator('.comment-text')).toHaveText('First line\n<b>not bold</b>')
  await expect(comments.first().locator('.comment-text b')).toHaveCount(0)
  expect(requested).toEqual([expect.stringContaining(`/api/comments?slug=${first.slug}`)])
})

test('with no approved comments, it says so', async ({ page }) => {
  await answerList(page, [])
  await page.goto(`/blog/${first.slug}`)
  await expect(page.locator('main .comments-note').first()).toHaveText('No comments yet.')
})

test('a list that cannot be loaded says so, and the form still works', async ({ page }) => {
  await page.route(API, route => route.fulfill({ status: 500 }))
  await page.goto(`/blog/${first.slug}`)
  await expect(page.locator('main .comments-note').first()).toHaveText('The comments could not be loaded.')
  await expect(page.locator('main .comment-form')).toBeVisible()
})

test('a comment the server publishes says so, and the list reloads with it', async ({ page }) => {
  const gets = answerLists(page, [[], [{ name: 'Erika Muster', text: 'A made-up comment.', createdAt: '2026-12-21T08:00:00.000Z' }]])
  const sent = answerPosts(page, 'approved')
  await page.goto(`/blog/${first.slug}`)
  await expect(page.locator('main .comments-note').first()).toHaveText('No comments yet.')

  const form = await fillForm(page, 'Erika Muster', 'A made-up comment.')
  await form.getByRole('button', { name: 'Send' }).click()

  await expect(page.locator('main .comments-sent')).toHaveText(PUBLISHED)
  await expect(page.locator('main .comment-form')).toHaveCount(0)
  await expect(page.locator('main .comment .comment-text')).toHaveText(['A made-up comment.'])
  expect(gets.count).toBe(2)
  expect(sent).toEqual([{ slug: first.slug, name: 'Erika Muster', text: 'A made-up comment.', website: '' }])
})

test('a comment a rule holds back says it waits for review, and the list is not reloaded', async ({ page }) => {
  const gets = answerLists(page, [[]])
  answerPosts(page, 'pending')
  await page.goto(`/blog/${first.slug}`)

  const form = await fillForm(page, 'Erika Muster', 'See www.example.test')
  await form.getByRole('button', { name: 'Send' }).click()

  await expect(page.locator('main .comments-sent')).toHaveText(HELD)
  await expect(page.locator('main .comment')).toHaveCount(0)
  expect(gets.count).toBe(1)
})

test('the form keeps to the server limits and sends nothing empty', async ({ page }) => {
  await answerList(page, [])
  const sent = answerPosts(page)
  await page.goto(`/blog/${first.slug}`)

  const form = page.locator('main .comment-form')
  await expect(form.getByLabel('Name')).toHaveAttribute('maxlength', String(MAX_NAME))
  await expect(form.getByLabel('Comment')).toHaveAttribute('maxlength', String(MAX_TEXT))
  await form.getByRole('button', { name: 'Send' }).click()
  await expect(form).toBeVisible()
  expect(sent).toEqual([])
})

test('a comment that cannot be sent says so and keeps the text', async ({ page }) => {
  await answerList(page, [])
  answerPosts(page, 500)
  await page.goto(`/blog/${first.slug}`)

  const form = await fillForm(page, 'Max', 'Kept for another try.')
  await form.getByRole('button', { name: 'Send' }).click()

  await expect(page.locator('main .comments-error')).toHaveText('Your comment could not be sent. Please try again later.')
  await expect(form.getByLabel('Comment')).toHaveValue('Kept for another try.')
})

test('the honeypot is hidden from people, and a bot that fills it gets the same answer', async ({ page }) => {
  await answerList(page, [])
  const sent = answerPosts(page)
  await page.goto(`/blog/${first.slug}`)

  const honeypot = page.locator('main .comment-form input[name="website"]')
  await expect(page.locator('main .honeypot')).toHaveAttribute('aria-hidden', 'true')
  await expect(honeypot).toHaveAttribute('tabindex', '-1')
  expect(await honeypot.evaluate(input => input.getBoundingClientRect().right)).toBeLessThan(0)

  await honeypot.fill('https://spam.example')
  const form = await fillForm(page, 'Bot', 'Buy now')
  await form.getByRole('button', { name: 'Send' }).click()

  await expect(page.locator('main .comments-sent')).toHaveText(PUBLISHED)
  expect(sent).toEqual([{ slug: first.slug, name: 'Bot', text: 'Buy now', website: 'https://spam.example' }])
})

for (const code of ['de', 'it']) {
  test.describe(`in ${code}`, () => {
    test.use({ storageState: savedLanguage(code) })

    test('the comment form is in the site language, with no missing text', async ({ page }) => {
      const problems = recordProblems(page)
      await answerList(page, [])
      await page.goto(`/blog/${first.slug}`)
      await expect(page.locator('main .comments')).toHaveAttribute('lang', code)
      await expect(page.locator('main .comments-heading')).not.toHaveText('Comments')
      expect(problems).toEqual([])
    })
  })
}
