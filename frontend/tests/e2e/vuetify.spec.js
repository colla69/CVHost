import { test, expect } from '@playwright/test'

// Vuetify 4 (#163) changed things that pages rely on without naming them. Each check below guards one fix
// made for it, found by comparing screenshots and computed styles against Vuetify 3.

test.describe('at phone width', () => {
  test.use({ viewport: { width: 390, height: 844 } })

  // Vuetify 4 dropped part of its reset; app.css puts it back. Without it the page lost its
  // permanent scrollbar gutter, and paragraphs and headings gained browser margins.
  test('the old reset still applies', async ({ page }) => {
    await page.goto('/aboutMe')
    await expect(page.locator('main .lg-page').first()).toBeVisible()
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflowY)).toBe('scroll')
    // A bare paragraph, which no site rule styles, so only the reset removes its browser margin.
    expect(await page.evaluate(() => {
      const p = document.body.appendChild(document.createElement('p'))
      return getComputedStyle(p).marginTop
    })).toBe('0px')
    // Outside its layer, the reset's * { padding: 0 } would beat every Vuetify component.
    await expect(page.locator('.lang-btn')).not.toHaveCSS('padding-left', '0px')
  })

  // With App.vue imported before the Vuetify plugin in main.js, the reset outranked .v-btn and
  // buttons fell back to weight 400.
  test('Vuetify styles outrank the reset', async ({ page }) => {
    await page.goto('/aboutMe')
    await expect(page.locator('main .lg-page').first()).toBeVisible()
    await expect(page.locator('.lang-btn')).toHaveCSS('font-weight', '500')
  })

  // A utility class such as mt-2 loses to site CSS since Vuetify 4, so the margin is in Menu.vue.
  test('the drawer keeps the gap under its name', async ({ page }) => {
    await page.goto('/aboutMe')
    await page.locator('.v-app-bar-nav-icon').click()
    await expect(page.locator('.drawer-head .lg-eyebrow')).toHaveCSS('margin-top', '8px')
  })

  // Vuetify's 64px for an open panel title lost to the card's 44px once Vuetify's CSS sat in a layer.
  test('an open project panel grows its title', async ({ page }) => {
    await page.goto('/projectInfos')
    const toggle = page.locator('.card-toggle').first()
    await toggle.click()
    await expect(toggle).toHaveCSS('min-height', '64px')
  })
})

// Vuetify 4 moved the lg breakpoint from 1280 to 1145px; vuetify.js keeps the old one, so the seven
// menu links still wait for 1280px.
test.describe('just under 1280px', () => {
  test.use({ viewport: { width: 1200, height: 800 } })

  test('the menu is still a drawer', async ({ page }) => {
    await page.goto('/aboutMe')
    await expect(page.locator('.v-app-bar-nav-icon')).toBeVisible()
  })
})
