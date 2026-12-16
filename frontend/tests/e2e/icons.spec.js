/* eslint-env browser */
import { test, expect } from '@playwright/test'
import { openSettled } from './helpers'

// Since #149 the icons are SVG paths from @mdi/js, registered as aliases in
// src/plugins/vuetify.js, not the whole MDI webfont. An alias missing there
// leaves an empty icon with no error, so check that each one draws a path.

async function iconPaths (page) {
  return page.locator('.v-icon').evaluateAll(icons => icons.map(icon => {
    const path = icon.querySelector('svg path')
    return path ? path.getAttribute('d') : null
  }))
}

async function expectDrawnIcons (page, minimum) {
  const paths = await iconPaths(page)
  expect(paths.length).toBeGreaterThanOrEqual(minimum)
  for (const d of paths) expect(d).toMatch(/^M/)
}

for (const colorScheme of ['light', 'dark']) {
  test.describe(`on a ${colorScheme} system`, () => {
    test.use({ colorScheme, viewport: { width: 390, height: 800 } })

    test('the menu and the theme switcher draw their icons', async ({ page }) => {
      await openSettled(page, '/')
      await page.locator('.lg-bar .v-app-bar-nav-icon').click()
      await expect(page.locator('.v-navigation-drawer')).toBeVisible()
      // The seven pages of src/nav.js, and the theme switcher.
      await expectDrawnIcons(page, 8)
      await expect(page.locator('.theme-toggle svg path')).toBeVisible()
    })

    test('the certificates draw the zoom and close icons', async ({ page }) => {
      // Phones open the PDF directly; the viewer dialog is desktop only.
      await page.setViewportSize({ width: 1280, height: 800 })
      await openSettled(page, '/qualifications')
      await page.locator('.cert-sheet').first().click()
      await expect(page.locator('.viewer-close svg path')).toBeVisible()
      await expectDrawnIcons(page, 2)
    })

    test('the project links draw the external-link icon', async ({ page }) => {
      await openSettled(page, '/projectInfos')
      // The link sits in the closed panel, which Vuetify renders only once opened.
      const toggles = page.locator('.card-toggle')
      for (let i = 0; i < await toggles.count(); i++) await toggles.nth(i).click()
      await expect(page.locator('.card-link .v-icon svg path').first()).toBeVisible()
      await expectDrawnIcons(page, 1)
    })
  })
}
