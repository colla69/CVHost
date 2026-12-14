import { test, expect } from '@playwright/test'

// The Home page as the owner sketched it in issue #100 (2026-12-14).

test('home shows the greeting, the six Now cards and the three contact buttons', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('h1')).toHaveText('Hi, I\'m Andrea.')
  await expect(page.locator('.now-card')).toHaveCount(6)
  // The one entry without a repository is a card without a link.
  await expect(page.locator('a.now-card')).toHaveCount(5)

  const contact = page.locator('.contact-buttons a')
  await expect(contact).toHaveCount(3)
  await expect(contact.nth(0)).toHaveAttribute('href', /^mailto:/)
  await expect(contact.nth(1)).toHaveAttribute('href', 'https://github.com/colla69')
  await expect(contact.nth(2)).toHaveAttribute('href', /linkedin\.com\/in\/actosti/)
  for (const external of [contact.nth(1), contact.nth(2)]) {
    await expect(external).toHaveAttribute('target', '_blank')
    await expect(external).toHaveAttribute('rel', 'noopener noreferrer')
  }
})
