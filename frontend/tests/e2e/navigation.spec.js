import { test, expect } from '@playwright/test'
import { BASE_URL, MENU_PATHS } from './helpers'

// Start from a different page, so the click has to change something.
const startFor = path => (path === '/' ? '/news' : '/')

async function expectArrivedAt (page, path, startTitle) {
  await expect(page).toHaveURL(`${BASE_URL}${path}`)
  await expect(page).not.toHaveTitle(startTitle)
}

for (const path of MENU_PATHS) {
  test(`the desktop menu reaches ${path}`, async ({ page }) => {
    await page.goto(startFor(path))
    await expect(page.locator('main .lg-page').first()).toBeVisible()
    const startTitle = await page.title()

    await page.locator(`nav.links a[href="${path}"]`).click()

    await expectArrivedAt(page, path, startTitle)
  })
}

// The privacy notice is linked from the footer of every page, and kept out of the menus (#126).
test('the footer reaches /privacy, and the menus do not list it', async ({ page }) => {
  await page.goto('/news')
  await expect(page.locator('main .lg-page').first()).toBeVisible()
  const startTitle = await page.title()
  await expect(page.locator('nav.links a[href="/privacy"]')).toHaveCount(0)

  await page.locator('footer a[href="/privacy"]').click()

  await expectArrivedAt(page, '/privacy', startTitle)
  await expect(page.locator('h1')).toHaveText('Privacy notice')
})

// The Contact page went in #106 (2026-12-14); links from outside the site may still point at it.
test('/contact lands on Home', async ({ page }) => {
  await page.goto('/contact')
  await expect(page).toHaveURL(`${BASE_URL}/`)
  await expect(page.locator('.hello')).toBeVisible()
})

test.describe('at phone width', () => {
  test.use({ viewport: { width: 390, height: 844 } })

  for (const path of MENU_PATHS) {
    test(`the drawer reaches ${path}`, async ({ page }) => {
      await page.goto(startFor(path))
      await expect(page.locator('main .lg-page').first()).toBeVisible()
      const startTitle = await page.title()

      await page.locator('.v-app-bar-nav-icon').click()
      await page.locator(`.v-navigation-drawer a[href="${path}"]`).click()

      await expectArrivedAt(page, path, startTitle)
    })
  }

  // On 2026-12-14 the bar's CV button left, and its `.cta` rule nearly went with it. The drawer's CV
  // button left on 2026-12-15; its e-mail button still uses the class.
  test('the drawer button keeps its bold weight', async ({ page }) => {
    await page.goto('/news')
    await expect(page.locator('main .lg-page').first()).toBeVisible()
    await page.locator('.v-app-bar-nav-icon').click()
    const buttons = page.locator('.v-navigation-drawer .cta')
    await expect(buttons).toHaveCount(1)
    for (const button of await buttons.all()) {
      await expect(button).toHaveCSS('font-weight', '600')
    }
  })
})
