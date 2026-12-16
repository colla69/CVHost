import { test, expect } from '@playwright/test'
import { LANGUAGES, openSettled, savedLanguage } from './helpers'
import projects from '../../src/components/projectInfos/project_infos.json'

// The Work page in two groups, as the owner decided in #170 (2026-12-16). The
// counts come from the JSON, so a new project needs no change here.
const GROUPS = ['own', 'work']
const VOLUNTEER = { en: 'Volunteer', de: 'Ehrenamt', it: 'Volontariato' }

test('every project names a valid group', () => {
  for (const project of projects) {
    expect(GROUPS, `project ${project.id}`).toContain(project.group)
  }
})

test('each group section shows its own projects', async ({ page }) => {
  await openSettled(page, '/projectInfos')
  for (const group of GROUPS) {
    const expected = projects.filter(project => project.group === group).length
    await expect(page.locator(`section#${group} article.card`)).toHaveCount(expected)
  }
})

for (const code of LANGUAGES) {
  test.describe(`in ${code}`, () => {
    test.use({ storageState: savedLanguage(code) })

    test('the volunteer project shows the volunteer tag instead of a company', async ({ page }) => {
      await openSettled(page, '/projectInfos')
      const volunteers = projects.filter(project => project.volunteer)
      await expect(page.locator('.card-volunteer')).toHaveText(volunteers.map(() => VOLUNTEER[code]))
    })
  })
}

test('the Home "See projects" button lands on the Work group, below the app bar', async ({ page }) => {
  await page.goto('/')
  await page.locator('a[href="/projectInfos#work"]').click()
  await expect(page).toHaveURL(/\/projectInfos#work$/)

  const heading = page.locator('section#work h2')
  await expect(heading).toBeInViewport()
  const barBottom = await page.locator('.lg-bar').evaluate(bar => bar.getBoundingClientRect().bottom)
  await expect.poll(() => heading.evaluate(h => h.getBoundingClientRect().top)).toBeGreaterThanOrEqual(barBottom)
  // Own projects come first, so landing on Work means the page scrolled.
  expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(0)
})
