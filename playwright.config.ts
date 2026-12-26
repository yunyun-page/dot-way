import { defineConfig } from '@playwright/test';

/*
 * E2E specs run against the production build served by `astro preview`.
 * The webServer reuses an already-running preview (local dev) and otherwise
 * starts one — `npm run build` must have run first (ci.yml order guarantees
 * build → check:dist → e2e).
 */
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  timeout: 30_000,
  retries: 0,
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:4321',
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'npm run preview',
    url: 'http://localhost:4321',
    reuseExistingServer: true,
    timeout: 60_000,
  },
  projects: [{ name: 'chromium', use: { browserName: 'chromium' } }],
});
