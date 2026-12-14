import { test, expect } from '@playwright/test'
import { LANGUAGES, PATHS, expectFile, expectPdf, savedLanguage } from './helpers'

const CV = { en: '/data/CV_en.pdf', de: '/data/Lebenslauf.pdf', it: '/data/CV_it.pdf' }
const hrefsOf = locator => locator.evaluateAll(links => links.map(link => link.getAttribute('href')))

for (const code of LANGUAGES) {
  test.describe(`in ${code}`, () => {
    test.use({ storageState: savedLanguage(code) })

    // The app bar lost its Download CV button on 2026-12-14, to fit the 56rem column; Home keeps one.
    test('Home offers the CV of that language', async ({ page }) => {
      await page.goto('/')
      await expect(page.locator('.home a.work-cv')).toHaveAttribute('href', CV[code])
    })

    // The Contact page's CV list moved into the "Say hello" card in #106 (2026-12-14).
    test('the Say hello card offers the CV in all three languages, each named in its own', async ({ page, request }) => {
      await page.goto('/')
      const pills = page.locator('.hello .cv-pills a[download]')
      await expect(pills).toHaveCount(3)
      expect((await hrefsOf(pills)).sort()).toEqual(Object.values(CV).sort())
      await expect(pills.filter({ hasText: 'Deutsch' })).toHaveAttribute('href', CV.de)
      await expect(pills.filter({ hasText: 'Italiano' })).toHaveAttribute('href', CV.it)
      await expect(pills.filter({ hasText: 'English' })).toHaveAttribute('href', CV.en)
      for (const href of await hrefsOf(pills)) await expectPdf(request, href)
    })

    test('every CV download link on every page returns a PDF', async ({ page, request }) => {
      const hrefs = new Set()
      for (const path of PATHS) {
        await page.goto(path)
        await expect(page.locator('footer a[download]').first()).toBeVisible()
        for (const href of await hrefsOf(page.locator('a[download][href$=".pdf"]'))) hrefs.add(href)
      }
      expect([...hrefs]).toContain(CV[code])
      for (const href of hrefs) await expectPdf(request, href)
    })
  })
}

test('the three footer CV links return PDFs', async ({ page, request }) => {
  await page.goto('/')
  await expect(page.locator('footer a[download]').first()).toBeVisible()
  const hrefs = await hrefsOf(page.locator('footer a[href$=".pdf"]'))
  expect(hrefs.sort()).toEqual(Object.values(CV).sort())
  for (const href of hrefs) await expectPdf(request, href)
})

test('every certificate thumbnail on /qualifications is a real image', async ({ page, request }) => {
  await page.goto('/qualifications')
  await expect(page.locator('.cert-sheet img').first()).toBeAttached()
  const sources = await page.locator('.cert-sheet img').evaluateAll(images => images.map(image => image.getAttribute('src')))
  expect(sources.length).toBeGreaterThan(0)
  for (const src of sources) await expectFile(request, src, 'image/jpeg', '\xFF\xD8\xFF')
})

test('every certificate tile on /qualifications opens a real PDF', async ({ page, request }) => {
  await page.goto('/qualifications')
  const tiles = page.locator('.cert-sheet')
  await expect(tiles.first()).toBeVisible()
  const viewer = page.locator('.viewer')

  for (let i = 0; i < await tiles.count(); i++) {
    await tiles.nth(i).click()
    await expect(viewer).toBeVisible()
    const frame = await viewer.locator('iframe').getAttribute('src')
    const links = await hrefsOf(viewer.locator('a[href]'))
    expect(links.length).toBeGreaterThan(0)
    for (const href of new Set([frame, ...links])) await expectPdf(request, href)
    await viewer.locator('button:has(.mdi-close)').click()
    await expect(viewer).toBeHidden()
  }
})

test('the complete document set on /qualifications is a real zip', async ({ page, request }) => {
  await page.goto('/qualifications')
  const href = await page.locator('.note a[download]').getAttribute('href')
  await expectFile(request, href, 'application/zip', 'PK')
})
