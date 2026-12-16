import { test, expect } from '@playwright/test'
import posts from '../../src/components/news/news.json'
import projects from '../../src/components/projectInfos/project_infos.json'
import { ILLUSTRATIONS } from '../../src/components/projectInfos/illustrations.js'
import { BASE_URL } from './helpers'

// The Notes and Work covers are drawn by CoverArt.vue from each item's id (#113). They replaced stock
// photos, so a card must keep the photo's size and get a picture of its own that a reload does not change.
// Since 2026-12-15 each Work cover is a drawing from projectInfos/illustrations.js; its `.accent` marks
// carry the theme colour.
const PAGES = [
  { path: '/news', card: 'article.note', cover: '.note-cover', count: posts.length, ratio: 16 / 9, mark: 'circle:not([class]), .drawing .accent' },
  { path: '/projectInfos', card: 'article.card', cover: '.card-cover', count: projects.length, ratio: 16 / 10, mark: '.accent' }
]

const THEMES = ['ledgerLight', 'ledgerDark']

const savedTheme = theme => ({
  cookies: [],
  origins: [{ origin: BASE_URL, localStorage: [{ name: 'lg-theme', value: theme }] }]
})

function covers (page, { card, cover }) {
  return page.locator(`main ${card}`).evaluateAll((cards, cover) => cards.map(element => {
    const svg = element.querySelector(`svg${cover}`)
    if (!svg) return null
    const box = svg.getBoundingClientRect()
    return {
      hidden: svg.getAttribute('aria-hidden'),
      text: svg.textContent.trim(),
      ratio: box.width / box.height,
      marks: svg.querySelectorAll('circle, rect').length,
      markup: svg.innerHTML
    }
  }), cover)
}

// Without a drawing a project falls back to the generated graph the owner rejected, and the
// test below still passes, because that graph is unique per id too.
test('every project has a hand-drawn cover', () => {
  const missing = projects.filter(project => !ILLUSTRATIONS[project.id]).map(project => project.id)
  expect(missing).toEqual([])
})

for (const spec of PAGES) {
  test(`every card on ${spec.path} has its own decorative cover, the same after a reload`, async ({ page }) => {
    // A plain load, not openSettled: the covers are inline, not lazy, and scrolling the long Work page
    // twice timed out in CI on 2026-12-15.
    await page.goto(spec.path)
    await expect(page.locator(`main ${spec.card}`)).toHaveCount(spec.count)
    const first = await covers(page, spec)

    expect(first).toHaveLength(spec.count)
    for (const cover of first) {
      expect(cover).not.toBeNull()
      expect(cover.hidden).toBe('true')
      expect(cover.text).toBe('')
      expect(cover.marks).toBeGreaterThan(0)
      expect(cover.ratio).toBeCloseTo(spec.ratio, 1)
    }
    expect(new Set(first.map(cover => cover.markup)).size).toBe(spec.count)

    await page.reload()
    await expect(page.locator(`main ${spec.card}`)).toHaveCount(spec.count)
    expect((await covers(page, spec)).map(cover => cover.markup)).toEqual(first.map(cover => cover.markup))
  })

  for (const theme of THEMES) {
    test.describe(`in ${theme}`, () => {
      test.use({ storageState: savedTheme(theme) })

      test(`covers on ${spec.path} take their colour from the theme`, async ({ page }) => {
        await page.goto(spec.path)
        await expect(page.locator(`.v-theme--${theme}`).first()).toBeAttached()
        const { fill, accent } = await page.locator(`main ${spec.cover} ${spec.mark}`).first().evaluate(mark => ({
          fill: getComputedStyle(mark).fill,
          accent: getComputedStyle(mark).getPropertyValue('--lg-accent').trim()
        }))
        // Normalised by the browser, so a hex token compares equal to the rgb() fill.
        const probe = await page.evaluate(color => {
          const element = document.createElement('div')
          element.style.color = color
          document.body.appendChild(element)
          const resolved = getComputedStyle(element).color
          element.remove()
          return resolved
        }, accent)
        expect(accent).not.toBe('')
        expect(fill).toBe(probe)
      })
    })
  }
}
