/* eslint-env browser */
import { test, expect } from '@playwright/test'
import { POSTS_DIR, readPosts } from '../../blog'
import { MAX_NAME, MAX_TEXT } from '../../src/blog/comments'
import { recordProblems, savedLanguage } from './helpers'

// Moderated comments under a blog post (#125). /api exists only behind CloudFront, so every test
// answers its requests itself. Names and texts are made up.
const first = readPosts(POSTS_DIR)[0]
const API = '**/api/comments*'

function answerList (page, comments) {
  return page.route(API, route => route.request().method() === 'GET'
    ? route.fulfill({ json: comments })
    : route.fallback())
}

// Records every POST body and answers it like the Lambda does.
function answerPosts (page, status = 202) {
  const sent = []
  page.route(API, route => {
    if (route.request().method() !== 'POST') return route.fallback()
    sent.push(route.request().postDataJSON())
    return route.fulfill({ status, json: status === 202 ? { status: 'pending' } : { error: 'internal error' } })
  })
  return sent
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

test('sending a comment posts it and says it shows once approved', async ({ page }) => {
  await answerList(page, [])
  const sent = answerPosts(page)
  await page.goto(`/blog/${first.slug}`)

  const form = await fillForm(page, 'Erika Muster', 'A made-up comment.')
  await form.getByRole('button', { name: 'Send' }).click()

  await expect(page.locator('main .comments-sent')).toHaveText('Thank you. Your comment will appear here once I have approved it.')
  await expect(page.locator('main .comment-form')).toHaveCount(0)
  expect(sent).toEqual([{ slug: first.slug, name: 'Erika Muster', text: 'A made-up comment.', website: '' }])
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

  await expect(page.locator('main .comments-sent')).toHaveText('Thank you. Your comment will appear here once I have approved it.')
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
