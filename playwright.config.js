import { defineConfig } from '@playwright/test';
import { existsSync } from 'node:fs';

const edge = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
export default defineConfig({
  testDir: './tests/e2e', workers: 1, fullyParallel: false, timeout: 45000,
  expect: { timeout: 7000 }, reporter: [['list'], ['json', { outputFile: 'artifacts/qa/e2e-results.json' }]],
  use: {
    baseURL: 'http://127.0.0.1:5180', viewport: { width: 1440, height: 1000 },
    launchOptions: { executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH || (existsSync(edge) ? edge : undefined) },
    trace: 'retain-on-failure', screenshot: 'only-on-failure',
  },
  webServer: { command: 'node server.mjs', env: { PORT: '5180' }, url: 'http://127.0.0.1:5180', reuseExistingServer: false },
});
