import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'fs'
import { tmpdir } from 'os'
import path from 'path'
import { test, expect } from '@playwright/test'
import { POSTS_DIR, feed, markdownToHtml, parsePost, postPage, readPosts } from '../../blog'
import { BASE_URL, openSettled, pageWidths, recordProblems, savedLanguage } from './helpers'

// The blog (#124): English-only posts written as markdown in src/blog/, built into JSON by blog.js.
const posts = readPosts(POSTS_DIR)
const first = posts[0]

test('there is at least one post to test against', () => {
  expect(posts.length).toBeGreaterThan(0)
})

// The Vite plugin (#151) builds the same files on request in `serve` that `build` writes into dist/.
test('the dev server serves the index and every post as JSON', async ({ request }) => {
  const index = await request.get('/posts/index.json')
  expect(index.headers()['content-type']).toContain('application/json')
  expect(await index.json()).toEqual(posts.map(({ html, links, ...summary }) => summary))
  for (const post of posts) {
    expect(await (await request.get(`/posts/${post.slug}.json`)).json()).toEqual(post)
  }
})

// #197: crawlers that build link previews run no JavaScript, so each post has its own HTML page, and
// readers and cross-posting tools get an RSS feed.
test('the feed lists every post, newest first, with absolute links', async ({ page, request }) => {
  const response = await request.get('/feed.xml')
  expect(response.headers()['content-type']).toContain('xml')
  const xml = await response.text()
  // The browser's own XML parser: a feed it cannot parse fails here.
  const items = await page.evaluate(source => {
    const doc = new DOMParser().parseFromString(source, 'application/xml')
    if (doc.querySelector('parsererror')) return null
    if (doc.documentElement.nodeName !== 'rss' || doc.documentElement.getAttribute('version') !== '2.0') return null
    return [...doc.querySelectorAll('channel > item')].map(item => ({
      title: item.querySelector('title').textContent,
      link: item.querySelector('link').textContent,
      guid: item.querySelector('guid').textContent,
      permaLink: item.querySelector('guid').getAttribute('isPermaLink'),
      pubDate: item.querySelector('pubDate').textContent,
      description: item.querySelector('description').textContent
    }))
  }, xml)
  expect(items).toEqual(posts.map(post => ({
    title: post.title,
    link: `https://colarietitosti.info/blog/${post.slug}`,
    guid: `https://colarietitosti.info/blog/${post.slug}`,
    permaLink: 'true',
    pubDate: new Date(`${post.date}T00:00:00Z`).toUTCString(),
    description: post.summary
  })))
})

test('each post has its own page whose share tags name the post', async ({ request }) => {
  const html = await (await request.get(`/blog/${first.slug}/index.html`)).text()
  const url = `https://colarietitosti.info/blog/${first.slug}`
  const escaped = text => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
  expect(html).toContain(`<title>${escaped(first.title)} — Andrea Colarieti Tosti</title>`)
  expect(html).toContain(`<meta property="og:title" content="${escaped(first.title)}">`)
  expect(html).toContain(`<link rel="canonical" href="${url}">`)
  expect(html).toContain(`<meta property="og:url" content="${url}">`)
  expect(html).toContain('<meta property="og:type" content="article">')
  expect(html).toContain(`<meta property="article:published_time" content="${first.date}">`)
  expect(html).not.toContain('profile:')
  expect(html).toContain('<div id="app"></div>')
})

test('the post page and the feed escape what they take from a post', () => {
  const post = { slug: 'a-post', title: 'Tom & "Jerry" <b>', date: '2026-01-02', summary: 'Less < more & "quoted"' }
  const indexHtml = readFileSync(path.join(POSTS_DIR, '../../index.html'), 'utf8')
  const html = postPage(indexHtml, post)
  expect(html).toContain('<meta property="og:title" content="Tom &amp; &quot;Jerry&quot; &lt;b&gt;">')
  expect(html).toContain('<meta property="og:description" content="Less &lt; more &amp; &quot;quoted&quot;">')
  const xml = feed([post])
  expect(xml).toContain('<title>Tom &amp; &quot;Jerry&quot; &lt;b&gt;</title>')
  expect(xml).toContain('<description>Less &lt; more &amp; &quot;quoted&quot;</description>')
})

test.describe('the build step', () => {
  test('reads the front matter and turns the markdown into HTML', () => {
    const post = parsePost('a-test-post', '---\ntitle: "A title"\ndate: 2026-01-02\nsummary: Short.\n---\n\nHello **you**.\n')
    expect(post).toEqual({ slug: 'a-test-post', title: 'A title', date: '2026-01-02', summary: 'Short.', words: 2, readingMinutes: 1, html: '<p>Hello <strong>you</strong>.</p>', links: [] })
  })

  // #192: 200 words a minute, rounded up, over the text only.
  test('counts the reading time from the words of the text, not its code, images or link URLs', () => {
    const minutesOf = body => parsePost('a-post', `---\ntitle: t\ndate: 2026-01-02\nsummary: s\n---\n\n${body}\n`).readingMinutes
    const words = n => Array(n).fill('word').join(' ')
    const code = '```\n' + words(500) + '\n```'
    expect(minutesOf('')).toBe(1)
    expect(minutesOf(words(200))).toBe(1)
    expect(minutesOf(words(201))).toBe(2)
    expect(minutesOf(`## ${words(199)}\n\n- [two words](https://example.com/a/long/url/with/many/parts)`)).toBe(2)
    expect(minutesOf(`${words(200)}\n\n${code}\n\n- one`)).toBe(2)
    expect(minutesOf(`${words(200)}\n\n${code}`)).toBe(1)
  })

  // #206: the admin page reads the word count from index.json to tell a read from a glance.
  test('puts the word count of the text in the index', async ({ request }) => {
    const post = parsePost('a-post', '---\ntitle: t\ndate: 2026-01-02\nsummary: s\n---\n\n## Two words\n\n```\nnot counted\n```\n')
    expect(post.words).toBe(2)
    const index = await (await request.get('/posts/index.json')).json()
    expect(index.every(entry => Number.isInteger(entry.words) && entry.words > 0)).toBe(true)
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

  // Added in #179, for a post with a list item wrapped onto an indented line and a link whose label
  // is a code span.
  test('joins an indented line to the list item above it', () => {
    expect(markdownToHtml('- one\n  two\n- three\n\nAfter.')).toBe('<ul><li>one two</li><li>three</li></ul>\n<p>After.</p>')
  })

  test('renders a code span inside a link label, and bold around a link', () => {
    expect(markdownToHtml('[`a*b*`](/x) and **[c](/y)**'))
      .toBe('<p><a href="/x"><code>a*b*</code></a> and <strong><a href="/y">c</a></strong></p>')
  })

  // 2026-12-30: the owner asked that every article ends with a list of the links it contains.
  test('collects the links of the text, each URL once, in the order they appear', () => {
    const imagesDir = mkdtempSync(path.join(tmpdir(), 'blog-images-'))
    mkdirSync(path.join(imagesDir, 'a-post'))
    writeFileSync(path.join(imagesDir, 'a-post', 'photo.jpg'), '')
    const body = [
      'See [the **army**](https://example.org/army) and [`code`](https://example.org/code).',
      '',
      '![A picture [not a link](https://example.org/alt)](photo.jpg)',
      '',
      '```',
      '[not a link](https://example.org/in-code)',
      '```',
      '',
      '- Again [the army, twice](https://example.org/army), and [the notes](/news).'
    ].join('\n')
    const post = parsePost('a-post', `---\ntitle: t\ndate: 2026-01-02\nsummary: s\n---\n\n${body}\n`, { imagesDir })
    expect(post.links).toEqual([
      { label: 'the army', url: 'https://example.org/army' },
      { label: 'code', url: 'https://example.org/code' },
      { label: 'the notes', url: '/news' }
    ])
  })

  test('keeps the links out of the index, which only lists the posts', async ({ request }) => {
    const index = await (await request.get('/posts/index.json')).json()
    expect(index.every(entry => !('links' in entry) && !('html' in entry))).toBe(true)
  })

  test('lists the posts newest first', () => {
    const dir = mkdtempSync(path.join(tmpdir(), 'blog-'))
    const post = (slug, date) => writeFileSync(path.join(dir, slug + '.md'), `---\ntitle: ${slug}\ndate: ${date}\nsummary: s\n---\n`)
    post('older', '2025-03-01')
    post('newest', '2026-02-01')
    post('middle', '2025-11-30')
    expect(readPosts(dir).map(post => post.slug)).toEqual(['newest', 'middle', 'older'])
  })

  test('escapes HTML in the text, so a post carries no raw markup into v-html', () => {
    expect(markdownToHtml('<script>alert(1)</script>')).toBe('<p>&lt;script&gt;alert(1)&lt;/script&gt;</p>')
  })

  test.describe('images (#141)', () => {
    // A scratch image folder with one post's files in it, so the tests do not depend on public/.
    const imagesDir = mkdtempSync(path.join(tmpdir(), 'blog-images-'))
    mkdirSync(path.join(imagesDir, 'a-post'))
    for (const file of ['hills.svg', 'a&b.svg']) writeFileSync(path.join(imagesDir, 'a-post', file), '<svg/>')
    const htmlOf = (body, base = '/') =>
      parsePost('a-post', `---\ntitle: t\ndate: 2026-01-02\nsummary: s\n---\n\n${body}\n`, { imagesDir, base }).html

    test('an image with a caption becomes a figure under the post\'s image folder', () => {
      expect(htmlOf('Before.\n![Blue hills](hills.svg "The hills, at noon")\nAfter.')).toBe([
        '<p>Before.</p>',
        '<figure><img src="/images/blog/a-post/hills.svg" alt="Blue hills" loading="lazy"><figcaption>The hills, at noon</figcaption></figure>',
        '<p>After.</p>'
      ].join('\n'))
    })

    test('an image without a caption has no figcaption, and the staging base goes in front', () => {
      expect(htmlOf('![Blue hills](hills.svg)', '/CVHost/'))
        .toBe('<figure><img src="/CVHost/images/blog/a-post/hills.svg" alt="Blue hills" loading="lazy"></figure>')
    })

    test('escapes the alt text, the caption and the file name', () => {
      expect(htmlOf('![<b>"x"</b>](a&b.svg "<i>c</i>")')).toBe(
        '<figure><img src="/images/blog/a-post/a&amp;b.svg" alt="&lt;b&gt;&quot;x&quot;&lt;/b&gt;" loading="lazy"><figcaption>&lt;i&gt;c&lt;/i&gt;</figcaption></figure>')
    })

    test('stops the build on a missing file, an empty alt text or an external URL', () => {
      expect(() => htmlOf('![Blue hills](nowhere.svg)')).toThrow(/"nowhere\.svg", which is not in/)
      expect(() => htmlOf('![Blue hills](Hills.svg)')).toThrow(/"Hills\.svg", which is not in/)
      expect(() => htmlOf('![Blue hills](..)')).toThrow(/which is not in/)
      expect(() => htmlOf('![../a-post/hills.svg](../a-post/hills.svg)')).toThrow(/name only the file/)
      expect(() => htmlOf('![](hills.svg)')).toThrow(/no alt text/)
      expect(() => htmlOf('![  ](hills.svg)')).toThrow(/no alt text/)
      expect(() => htmlOf('![Blue hills](https://example.com/hills.svg)')).toThrow(/from another server/)
      expect(() => htmlOf('![Blue hills](//example.com/hills.svg)')).toThrow(/from another server/)
    })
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

// #192: the label belongs to the site, so it follows the site language although the posts do not.
test('the list and the article show a reading time beside the date', async ({ page }) => {
  await page.route('**/api/comments*', route => route.fulfill({ json: [] }))
  await page.goto('/blog')
  await expect(page.locator('main a.post .post-date').first()).toContainText(/ · \d+ min read$/)
  await page.goto(`/blog/${first.slug}`)
  await expect(page.locator('main .article-date')).toContainText(/ · \d+ min read$/)
})

test('a post opens from the list', async ({ page }) => {
  await page.goto('/blog')
  await page.locator(`main a.post[href="/blog/${first.slug}"]`).click()
  await expect(page).toHaveURL(`${BASE_URL}/blog/${first.slug}`)
  await expect(page.locator('main .article-title')).toHaveText(first.title)
})

test.describe('in German, the site language does not change the posts', () => {
  test.use({ storageState: savedLanguage('de') })

  test('the list shows the German reading time', async ({ page }) => {
    await page.goto('/blog')
    await expect(page.locator('main a.post .post-date').first()).toContainText(/ · \d+ Min\. Lesezeit$/)
  })

  test(`a direct load of /blog/${first.slug} shows the English article`, async ({ page }) => {
    const problems = recordProblems(page)
    // The dev server has no /api: without an answer, the comments list would log a 404 (#125).
    await page.route('**/api/comments*', route => route.fulfill({ json: [] }))
    await openSettled(page, `/blog/${first.slug}`)
    await expect(page.locator('main .article-title')).toHaveText(first.title)
    await expect(page.locator('main .article-date')).toContainText(new Date(first.date).toLocaleDateString('en-GB',
      { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' }))
    await expect(page.locator('main .article-date')).toContainText(/ · \d+ Min\. Lesezeit$/)
    await expect(page.locator('main .article-date [lang="de"]')).toHaveCount(1)
    // Through the browser's parser, which writes the build's &quot; in a text node back as " (#179).
    const expected = await page.evaluate(html => {
      const template = document.createElement('template')
      template.innerHTML = html
      return template.innerHTML
    }, first.html)
    expect(await page.locator('main .article-text').innerHTML()).toBe(expected)
    await expect(page.locator('main .lg-page').first()).toHaveAttribute('lang', 'en')
    await expect(page).toHaveTitle(`${first.title} — Andrea Colarieti Tosti`)
    expect(problems).toEqual([])
  })
})

test('an unknown slug says there is no such post', async ({ page }) => {
  await page.goto('/blog/no-such-post')
  await expect(page.locator('main .missing')).toHaveText('There is no post at this address.')
  await expect(page.locator('main .article')).toHaveCount(0)
})

test('a post that cannot be fetched says so, rather than that it does not exist', async ({ page }) => {
  await page.route(`**/posts/${first.slug}.json`, route => route.fulfill({ status: 500 }))
  await page.goto(`/blog/${first.slug}`)
  await expect(page.locator('main .missing')).toHaveText('The post could not be loaded. Please try again later.')
})

test('a link in a post to a page of the site changes the page without reloading the app', async ({ page }) => {
  await page.route(`**/posts/${first.slug}.json`, route => route.fulfill({
    json: { ...first, html: '<p><a href="/news">the notes</a></p>' }
  }))
  await page.goto(`/blog/${first.slug}`)
  await page.evaluate(() => { window.notReloaded = true })
  await page.locator('main .article-text a').click()
  await expect(page).toHaveURL(`${BASE_URL}/news`)
  await expect(page.locator('main article.note').first()).toBeVisible()
  expect(await page.evaluate(() => window.notReloaded)).toBe(true)
})

test('a post ends with the list of its links, and an outside link opens in a new tab', async ({ page }) => {
  await page.route(`**/posts/${first.slug}.json`, route => route.fulfill({
    json: { ...first, links: [{ label: 'An example', url: 'https://example.org/a/page' }, { label: 'the notes', url: '/news' }] }
  }))
  await page.goto(`/blog/${first.slug}`)
  const links = page.locator('main .article-links a')
  await expect(links).toHaveCount(2)
  await expect(links.first()).toContainText('An example')
  await expect(links.first()).toContainText('example.org/a/page')
  await expect(links.first()).toHaveAttribute('href', 'https://example.org/a/page')
  await expect(links.first()).toHaveAttribute('target', '_blank')
  await expect(links.first()).toHaveAttribute('rel', 'noopener')
  await page.evaluate(() => { window.notReloaded = true })
  await links.nth(1).click()
  await expect(page).toHaveURL(`${BASE_URL}/news`)
  expect(await page.evaluate(() => window.notReloaded)).toBe(true)
})

test('a post without links shows no links list', async ({ page }) => {
  await page.route(`**/posts/${first.slug}.json`, route => route.fulfill({ json: { ...first, links: [] } }))
  await page.goto(`/blog/${first.slug}`)
  await expect(page.locator('main .article-text')).toBeVisible()
  await expect(page.locator('main .article-links')).toHaveCount(0)
})

for (const theme of ['ledgerLight', 'ledgerDark']) {
  for (const width of [320, 390, 1280]) {
    test.describe(`at ${width}px in ${theme}`, () => {
      test.use({
        viewport: { width, height: 900 },
        storageState: { cookies: [], origins: [{ origin: BASE_URL, localStorage: [{ name: 'lg-theme', value: theme }] }] }
      })

      if (theme === 'ledgerLight') {
        // No post has an image since the placeholder went (#179), so a stand-in post shows a
        // certificate thumbnail: 520px wide, wider than the text at 320px.
        test('an image in a post loads and fits the width', async ({ page }) => {
          await page.route(`**/posts/${first.slug}.json`, route => route.fulfill({
            json: {
              ...first,
              html: '<figure><img src="/img/certs/ABI.jpg" alt="A certificate" loading="lazy">' +
                '<figcaption>An image, with its caption under it.</figcaption></figure>'
            }
          }))
          await openSettled(page, `/blog/${first.slug}`)
          const image = page.locator('main .article-text figure img')
          await image.scrollIntoViewIfNeeded()
          await expect.poll(() => image.evaluate(img => img.complete && img.naturalWidth)).toBeGreaterThan(0)
          await expect(page.locator('main .article-text figcaption')).toHaveText('An image, with its caption under it.')
          const text = await page.locator('main .article-text').boundingBox()
          const box = await image.boundingBox()
          expect(box.width).toBeLessThanOrEqual(text.width)
          const { scrollWidth, clientWidth, tooWide } = await pageWidths(page)
          expect(tooWide).toEqual([])
          expect(scrollWidth).toBeLessThanOrEqual(clientWidth)
        })
      }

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
