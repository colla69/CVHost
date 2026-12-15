import { test, expect } from '@playwright/test'
import { LANGUAGES, PATHS, expectFile, expectPdf, savedLanguage } from './helpers'

const hrefsOf = locator => locator.evaluateAll(links => links.map(link => link.getAttribute('href')))

// The owner took every CV download off the site on 2026-12-15; the CV goes out by hand now.
for (const code of LANGUAGES) {
  test.describe(`in ${code}`, () => {
    test.use({ storageState: savedLanguage(code) })

    test('no page links a CV', async ({ page }) => {
      for (const path of PATHS) {
        await page.goto(path)
        await expect(page.locator('footer')).toBeVisible()
        const hrefs = await hrefsOf(page.locator('a[href]'))
        expect(hrefs.filter(href => /CV_|Lebenslauf|CV_Docs/i.test(href)), path).toEqual([])
      }
    })
  })
}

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
