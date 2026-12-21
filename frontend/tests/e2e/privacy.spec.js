import { test, expect } from '@playwright/test'

// The fields the analytics backend may store, from the table in infra/CLAUDE.md (#120). The
// privacy notice must list each one: when the backend gains or drops a field, this list and the
// page change together.
const STORED_FIELDS = [
  'Page',
  'Arrival time',
  'Leaving time',
  'Visible time',
  'Scroll depth',
  'Referring site',
  'Link source tag',
  'Browser, operating system and device type',
  'Bot',
  'Browser language',
  'Country',
  'Page view number',
  'Visit number'
]

test('the privacy notice lists every analytics field the backend stores', async ({ page }) => {
  await page.goto('/privacy')
  await expect(page.locator('.fields dt')).toHaveText(STORED_FIELDS)
})

test('the privacy notice gives the contact address the footer shows', async ({ page }) => {
  await page.goto('/privacy')
  const footerMail = await page.locator('footer a[href^="mailto:"]').getAttribute('href')
  await expect(page.locator(`.contact a[href="${footerMail}"]`)).toBeVisible()
})
