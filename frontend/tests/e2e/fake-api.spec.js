import { test, expect } from '@playwright/test'
import fs from 'fs'
import path from 'path'

// The in-browser fake of /api (#146) is for staging and the dev server only: the production bundle
// must not contain it, and must still call the real /api. CI runs `npm run build` before the tests;
// a dist/ that is missing or built for staging is skipped.
const DIST = path.resolve(__dirname, '../../dist')

function productionScripts () {
  const index = path.join(DIST, 'index.html')
  if (!fs.existsSync(index) || fs.readFileSync(index, 'utf8').includes('/CVHost/')) return null
  const dir = path.join(DIST, 'static')
  return fs.readdirSync(dir).filter(name => name.endsWith('.js'))
    .map(name => fs.readFileSync(path.join(dir, name), 'utf8')).join('\n')
}

test('the production bundle calls the real /api and holds no fake', () => {
  const scripts = productionScripts()
  test.skip(scripts === null, 'no production build in dist/')
  expect(scripts).toContain('/api/comments')
  expect(scripts).toContain('/api/visit/')
  expect(scripts).not.toContain('[fake /api]')
  expect(scripts).not.toContain('Erika Muster')
  // The admin fake (#174): its sample comment.
  expect(scripts).toContain('/api/admin')
  expect(scripts).not.toContain('Is <b>this</b> bold?')
})
