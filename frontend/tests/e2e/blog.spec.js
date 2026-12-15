/* eslint-env browser */
import { test, expect } from '@playwright/test'
import { POSTS_DIR, markdownToHtml, parsePost, readPosts } from '../../blog'
import { BASE_URL, openSettled, pageWidths, recordProblems, savedLanguage } from './helpers'

// The blog (#124): English-only posts written as markdown in src/blog/, built into JSON by blog.js.
const posts = readPosts(POSTS_DIR)
const first = posts[0]

test('there is at least one post to test against', () => {
  expect(posts.length).toBeGreaterThan(0)
})

test.describe('the build step', () => {
  test('reads the front matter and turns the markdown into HTML', () => {
    const post = parsePost('a-test-post', '---\ntitle: "A title"\ndate: 2026-01-02\nsummary: Short.\n---\n\nHello **you**.\n')
    expect(post).toEqual({ slug: 'a-test-post', title: 'A title', date: '2026-01-02', summary: 'Short.', html: '<p>Hello <strong>you</strong>.</p>' })
  })

  test('stops on a post it cannot read', () => {
    expect(() => parsePost('Bad Slug', '---\ntitle: t\ndate: 2026-01-02\nsummary: s\n---\n')).toThrow(/slug/)
    expect(() => parsePost('no-summary', '---\ntitle: t\ndate: 2026-01-02\n---\n')).toThrow(/summary/)
    expect(() => parsePost('bad-date', '---\ntitle: t\ndate: 2 Jan 2026\nsummary: s\n---\n')).toThrow(/YYYY-MM-DD/)
    expect(() => parsePost('no-front-matter', 'Just text')).toThrow(/front matter/)
  })

  test('converts the supported markdown', () => {
    const html = markdownToHtml([
      '## Heading', '', 'One *two* `<b>` [link](/news).', 'Same paragraph.', '',
      '- a', '- b', '', '1. x', '2. y', '', '> quoted', '', '```', '<i>raw</i> **not bold**', '```'
    ].join('\n'))
    expect(html).toBe([
      '<h2>Heading</h2>',
      '<p>One <em>two</em> <code>&lt;b&gt;</code> <a href="/news">link</a>. Same paragraph.</p>',
      '<ul><li>a</li><li>b</li></ul>',
      '<ol><li>x</li><li>y</li></ol>',
      '<blockquote><p>quoted</p></blockquote>',
      '<pre><code>&lt;i&gt;raw&lt;/i&gt; **not bold**</code></pre>'
    ].join('\n'))
  })

  test('escapes HTML in the text, so a post carries no raw markup into v-html', () => {
    expect(markdownToHtml('<script>alert(1)</script>')).toBe('<p>&lt;script&gt;alert(1)&lt;/script&gt;</p>')
  })
})

test('/blog lists every post, newest first, each with a cover', async ({ page }) => {
  await page.goto('/blog')
  const cards = page.locator('main a.post')
  await expect(cards).toHaveCount(posts.length)
  await expect(cards.locator('.post-title')).toHaveText(posts.map(post => post.title))
  await expect(cards.locator('.post-summary')).toHaveText(posts.map(post => post.summary))
  for (const cover of await cards.locator('svg.post-cover').all()) {
    await expect(cover).toHaveAttribute('aria-hidden', 'true')
    expect(await cover.locator('circle, rect').count()).toBeGreaterThan(0)
  }
})

test('a post opens from the list', async ({ page }) => {
  await page.goto('/blog')
  await page.locator(`main a.post[href="/blog/${first.slug}"]`).click()
  await expect(page).toHaveURL(`${BASE_URL}/blog/${first.slug}`)
  await expect(page.locator('main .article-title')).toHaveText(first.title)
})

test.describe('in German, the site language does not change the posts', () => {
  test.use({ storageState: savedLanguage('de') })

  test(`a direct load of /blog/${first.slug} shows the English article`, async ({ page }) => {
    const problems = recordProblems(page)
    await openSettled(page, `/blog/${first.slug}`)
    await expect(page.locator('main .article-title')).toHaveText(first.title)
    await expect(page.locator('main .article-date')).toHaveText(new Date(first.date).toLocaleDateString('en-GB',
      { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' }))
    expect(await page.locator('main .article-text').innerHTML()).toBe(first.html)
    await expect(page.locator('main .lg-page').first()).toHaveAttribute('lang', 'en')
    await expect(page).toHaveTitle(`${first.title} — Andrea Colarieti Tosti`)
    expect(problems).toEqual([])
  })
})

test('an unknown slug says there is no such post', async ({ page }) => {
  await page.goto('/blog/no-such-post')
  await expect(page.locator('main .missing')).toBeVisible()
  await expect(page.locator('main .article')).toHaveCount(0)
})

for (const theme of ['ledgerLight', 'ledgerDark']) {
  for (const width of [320, 390, 1280]) {
    test.describe(`at ${width}px in ${theme}`, () => {
      test.use({
        viewport: { width, height: 900 },
        storageState: { cookies: [], origins: [{ origin: BASE_URL, localStorage: [{ name: 'lg-theme', value: theme }] }] }
      })

      test(`/blog/${first.slug} fits the width`, async ({ page }) => {
        await openSettled(page, `/blog/${first.slug}`)
        await expect(page.locator(`.v-theme--${theme}`).first()).toBeAttached()
        const { scrollWidth, clientWidth, tooWide } = await pageWidths(page)
        expect(tooWide).toEqual([])
        expect(scrollWidth).toBeLessThanOrEqual(clientWidth)
      })
    })
  }
}
