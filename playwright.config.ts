import { defineConfig, devices } from '@playwright/test'

const PORT = 4173

/** Set E2E_BASE_URL to test a site that is already running, e.g. the Docker image in CI. */
const externalBaseURL = process.env.E2E_BASE_URL
const baseURL = externalBaseURL ?? `http://localhost:${PORT}`

/**
 * End-to-end tests run against a production build with the mock API turned on,
 * served by `vite preview`. The build happens in `webServer`, so `yarn test:e2e` is enough.
 */
export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL,
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
  webServer: externalBaseURL
    ? undefined
    : {
        command: `vite build && vite preview --port ${PORT} --strictPort`,
        url: baseURL,
        env: { VITE_API_MOCKING: 'true', VITE_SITE_URL: baseURL },
        reuseExistingServer: !process.env.CI,
        timeout: 120_000,
      },
})
