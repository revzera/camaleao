import { defineConfig, devices } from '@playwright/test'

// Porta dedicada pro dev server de E2E — diferente da porta 8000 usada no
// dev normal (npm run dev/dev:safe), pra não colidir se o dev já estiver
// rodando localmente enquanto os testes rodam.
const PORT = 8123
const BASE_URL = `http://localhost:${PORT}`

export default defineConfig({
  testDir: './e2e',
  globalSetup: './e2e/global-setup.ts',
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  // A suíte inteira bate no mesmo Postgres real (Neon), igual o Vitest —
  // ver vitest.config.ts. Rodar specs em paralelo faria partidas de testes
  // diferentes disputarem linhas/estado — mantém sequencial.
  workers: 1,
  reporter: [
    ['html', { open: 'never', outputFolder: 'playwright-report' }],
    ['list'],
  ],
  use: {
    baseURL: BASE_URL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: {
    // IMPORTANTE: nunca usar `next dev` puro (Turbopack) aqui — neste projeto
    // (Windows) o Turbopack multiplica processos node órfãos até travar a
    // máquina (ver scripts/dev-guard.ps1). Sempe --webpack.
    command: `npx next dev -p ${PORT} --webpack`,
    url: BASE_URL,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
    stdout: 'pipe',
    stderr: 'pipe',
  },
})
