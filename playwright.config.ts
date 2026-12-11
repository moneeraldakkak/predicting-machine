import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './tests/browser',
  use: { baseURL: 'http://localhost:3000', channel: 'msedge' },
  webServer: { command: 'npm run preview', url: 'http://localhost:3000', reuseExistingServer: true },
})
