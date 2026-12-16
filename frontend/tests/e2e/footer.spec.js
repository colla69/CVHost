import { test, expect } from '@playwright/test'
import { LANGUAGES, savedLanguage } from './helpers'

// Since #122 the site counts visits with its own first-party analytics, so the fine print
// may only rule out third-party trackers (#168). The word for "third party" per language:
const THIRD_PARTY = { en: /third-party/i, de: /Drittanbieter/i, it: /terze parti/i }

for (const code of LANGUAGES) {
  test.describe(`in ${code}`, () => {
    test.use({ storageState: savedLanguage(code) })

    test('the fine print rules out only third-party trackers', async ({ page }) => {
      await page.goto('/')
      const fine = page.locator('footer .foot-fine')
      await expect(fine).toBeVisible()
      const text = await fine.innerText()

      const trackerClauses = text.split(/[,.;]/).filter(clause => /tracker/i.test(clause))
      expect(trackerClauses).not.toHaveLength(0)
      for (const clause of trackerClauses) expect(clause).toMatch(THIRD_PARTY[code])
      // The photo credits went with the stock photos in #113.
      expect(text).not.toContain('CREDITS.md')
      await expect(fine.locator('code')).toHaveCount(0)
    })
  })
}
