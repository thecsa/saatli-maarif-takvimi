import { defineConfig } from '@playwright/test';
import { resolvePlaywrightExecutablePath } from './scripts/desktop-launcher.mjs';

const executablePath = resolvePlaywrightExecutablePath();

export default defineConfig({
  testDir: './tests/e2e',
  timeout: 30_000,
  retries: 0,
  use: {
    baseURL: 'http://127.0.0.1:4179',
    headless: true,
    ...(executablePath ? { launchOptions: { executablePath } } : {}),
    viewport: { width: 1280, height: 1024 },
  },
  webServer: {
    command: 'npx vite preview --host 127.0.0.1 --port 4179 --strictPort',
    url: 'http://127.0.0.1:4179',
    reuseExistingServer: false,
    timeout: 30_000,
  },
});
