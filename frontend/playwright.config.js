import { defineConfig, devices } from '@playwright/test'
import { PORT } from './tests/e2e/port'

// The dev server on purpose: it has the SPA fallback, and the [i18n] fallback
// warnings exist only in development builds.
export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  timeout: 60000,
  use: { baseURL: `http://localhost:${PORT}` },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: `npm run serve -- --port ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: true,
    // Vite starts in a second, but compiles each module on first request, so the
    // first page is slow; the margin is for a busy machine.
    timeout: 180000
  }
})
