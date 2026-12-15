import { test, expect } from '@playwright/test'

const THEME_TOGGLE = '.lg-bar button:has(.mdi-weather-night), .lg-bar button:has(.mdi-weather-sunny)'

for (const [colorScheme, from, to] of [['light', 'ledgerLight', 'ledgerDark'], ['dark', 'ledgerDark', 'ledgerLight']]) {
  test.describe(`on a ${colorScheme} system`, () => {
    test.use({ colorScheme })

    test(`the theme toggle switches from ${from} to ${to}`, async ({ page }) => {
      await page.goto('/')
      await expect(page.locator('.v-application')).toHaveClass(new RegExp(`v-theme--${from}`))

      await page.locator(THEME_TOGGLE).click()

      await expect(page.locator('.v-application')).toHaveClass(new RegExp(`v-theme--${to}`))
    })

    // On 2026-12-14 the redesign changed --lg-paper but not the theme-color meta,
    // so the mobile address bar showed the old colour above the new page.
    test(`the ${colorScheme} theme-color matches the ${from} paper`, async ({ page }) => {
      await page.goto('/')
      await expect(page.locator('.v-application')).toHaveClass(new RegExp(`v-theme--${from}`))

      const paper = await page.locator('.v-application').evaluate(el => getComputedStyle(el).getPropertyValue('--lg-paper').trim())
      const themeColor = await page.locator(`meta[name="theme-color"][media="(prefers-color-scheme: ${colorScheme})"]`).getAttribute('content')

      expect(themeColor.toLowerCase()).toBe(paper.toLowerCase())
    })

    test(`a toggled ${to} theme survives a reload`, async ({ page }) => {
      await page.goto('/')
      await page.locator(THEME_TOGGLE).click()
      await expect(page.locator('.v-application')).toHaveClass(new RegExp(`v-theme--${to}`))

      await page.reload()

      await expect(page.locator('.v-application')).toHaveClass(new RegExp(`v-theme--${to}`))
    })
  })
}

test('toggling the theme twice returns to the light theme', async ({ page }) => {
  await page.goto('/')
  await page.locator(THEME_TOGGLE).click()
  await expect(page.locator('.v-application')).toHaveClass(/v-theme--ledgerDark/)

  await page.locator(THEME_TOGGLE).click()

  await expect(page.locator('.v-application')).toHaveClass(/v-theme--ledgerLight/)
})
