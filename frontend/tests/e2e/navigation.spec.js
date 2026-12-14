import { test, expect } from '@playwright/test'
import { BASE_URL, PATHS } from './helpers'

// Start from a different page, so the click has to change something.
const startFor = path => (path === '/' ? '/contact' : '/')

async function expectArrivedAt (page, path, startTitle) {
  await expect(page).toHaveURL(`${BASE_URL}${path}`)
  await expect(page).not.toHaveTitle(startTitle)
}

for (const path of PATHS) {
  test(`the desktop menu reaches ${path}`, async ({ page }) => {
    await page.goto(startFor(path))
    await expect(page.locator('main .lg-page').first()).toBeVisible()
    const startTitle = await page.title()

    await page.locator(`nav.links a[href="${path}"]`).click()

    await expectArrivedAt(page, path, startTitle)
  })
}

test.describe('at phone width', () => {
  test.use({ viewport: { width: 390, height: 844 } })

  for (const path of PATHS) {
    test(`the drawer reaches ${path}`, async ({ page }) => {
      await page.goto(startFor(path))
      await expect(page.locator('main .lg-page').first()).toBeVisible()
      const startTitle = await page.title()

      await page.locator('.v-app-bar-nav-icon').click()
      await page.locator(`.v-navigation-drawer a[href="${path}"]`).click()

      await expectArrivedAt(page, path, startTitle)
    })
  }

  // On 2026-12-14 the bar's CV button left, and its `.cta` rule nearly went with it, though the
  // drawer buttons still use the class.
  test('the drawer buttons keep their bold weight', async ({ page }) => {
    await page.goto('/contact')
    await expect(page.locator('main .lg-page').first()).toBeVisible()
    await page.locator('.v-app-bar-nav-icon').click()
    const buttons = page.locator('.v-navigation-drawer .cta')
    await expect(buttons).toHaveCount(2)
    for (const button of await buttons.all()) {
      await expect(button).toHaveCSS('font-weight', '600')
    }
  })
})
