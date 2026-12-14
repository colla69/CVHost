/* eslint-env browser */
import { test, expect } from '@playwright/test'
import { openSettled } from './helpers'

// The sketch look of #100, carried to every page in #101.

const SECTION_PAGES = ['/', '/aboutMe', '/experience', '/qualifications', '/contact']
const CARD_PAGES = ['/aboutMe', '/projectInfos', '/news', '/qualifications']

test.use({ viewport: { width: 1280, height: 800 } })

test('the content column is 56rem wide at most', async ({ page }) => {
  await openSettled(page, '/experience')
  const width = await page.locator('.lg-inner').first().evaluate(element => element.getBoundingClientRect().width)
  expect(width).toBeLessThanOrEqual(56 * 16)
})

test('the app bar is slim and names the owner', async ({ page }) => {
  await openSettled(page, '/')
  const bar = page.locator('.lg-bar')
  // 52px, the sketch's 3.25rem, plus the 1px rule under the bar.
  expect((await bar.boundingBox()).height).toBe(53)
  await expect(bar.locator('.brand-name')).toHaveText('Andrea Colarieti Tosti')
})

for (const path of SECTION_PAGES) {
  test(`section headings on ${path} carry the orange dot, not an ink rule`, async ({ page }) => {
    await openSettled(page, path)
    const headings = await page.locator('main h2.lg-dot').evaluateAll(elements => elements.map(element => ({
      dot: getComputedStyle(element, '::before').borderRadius,
      rule: getComputedStyle(element).borderTopWidth
    })))
    expect(headings.length).toBeGreaterThan(0)
    for (const heading of headings) expect(heading).toEqual({ dot: '50%', rule: '0px' })
  })
}

for (const path of CARD_PAGES) {
  // The line must sit on the overlay: an inset shadow on the card itself hides under a full-bleed image.
  test(`cards on ${path} have the 14px radius and the line above their content`, async ({ page }) => {
    await openSettled(page, path)
    const cards = await page.locator('main .lg-card').evaluateAll(elements => elements.map(element => ({
      radius: getComputedStyle(element).borderTopLeftRadius,
      lineOnTop: getComputedStyle(element, '::after').boxShadow.includes('inset')
    })))
    expect(cards.length).toBeGreaterThan(0)
    for (const card of cards) expect(card).toEqual({ radius: '14px', lineOnTop: true })
  })
}

test('buttons are pills', async ({ page }) => {
  await openSettled(page, '/contact')
  const radius = await page.locator('main .v-btn').first().evaluate(element => getComputedStyle(element).borderTopLeftRadius)
  expect(radius).toBe('9999px')
})
