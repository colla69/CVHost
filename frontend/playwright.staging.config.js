import { defineConfig, devices } from '@playwright/test'
import { PORT } from './tests/e2e/port'

// The staging build (#129), served the way GitHub Pages serves it. Build first:
// `npm run build:staging`, then `npx playwright test -c playwright.staging.config.js`.
const STAGING_PORT = PORT + 1

export default defineConfig({
  testDir: 'tests/staging',
  timeout: 60000,
  use: { baseURL: `http://localhost:${STAGING_PORT}` },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: `node tests/staging/serve.js ${STAGING_PORT}`,
    url: `http://localhost:${STAGING_PORT}/CVHost/`,
    reuseExistingServer: false
  }
})
