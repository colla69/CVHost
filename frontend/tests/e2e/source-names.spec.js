import { readdirSync } from 'fs'
import path from 'path'
import { test, expect } from '@playwright/test'

// On a disk that ignores case, as macOS's does by default, an extensionless
// import such as '@/components/CV/Education' can resolve to education.js
// instead of Education.vue, and the build fails (#133, 2026-12-16). Linux CI
// never sees it, so this check does: no folder in src may hold two files whose
// names differ only by case once a resolvable extension is dropped.

const SRC = path.join(__dirname, '../../src')

// The extensions Vite tries for an import without one (resolve.extensions in vite.config.mjs).
const RESOLVED = ['.mjs', '.js', '.jsx', '.vue', '.json']

function importNames (dir) {
  return readdirSync(dir, { withFileTypes: true })
    .filter(entry => entry.isDirectory() || RESOLVED.includes(path.extname(entry.name)))
    .map(entry => entry.isDirectory() ? entry.name : path.basename(entry.name, path.extname(entry.name)))
}

function caseClashes (names) {
  const byLower = new Map()
  for (const name of new Set(names)) {
    const lower = name.toLowerCase()
    byLower.set(lower, [...(byLower.get(lower) || []), name])
  }
  return [...byLower.values()].filter(group => group.length > 1)
}

function folders (dir) {
  const below = readdirSync(dir, { withFileTypes: true })
    .filter(entry => entry.isDirectory())
    .flatMap(entry => folders(path.join(dir, entry.name)))
  return [dir, ...below]
}

test('caseClashes finds names that differ only by case', () => {
  expect(caseClashes(['Education', 'education', 'roles', 'news', 'news'])).toEqual([['Education', 'education']])
})

test('no folder in src holds import names that differ only by case', () => {
  const clashes = folders(SRC).flatMap(dir =>
    caseClashes(importNames(dir)).map(group => `${path.relative(SRC, dir) || '.'}: ${group.join(', ')}`))
  expect(clashes).toEqual([])
})
