import { defineConfig, devices } from '@playwright/test';
import { INSTANCIAS, noSitePublico } from './support/ambiente';

export default defineConfig({
  testDir: './tests',
  globalSetup: require.resolve('./support/verificarAmbiente'),
  timeout: 60_000,
  expect: { timeout: 10_000 },
  forbidOnly: true,
  /** O retry esconderia defeito e instabilidade atrás de um "flaky", e cada tentativa deixa mais um cliente na base. */
  retries: 0,
  fullyParallel: true,
  /** Um por instância. No site público são 4, mas support/ritmo.ts espaça as largadas. */
  workers: noSitePublico ? 4 : INSTANCIAS.length,
  reporter: [
    ['list'],
    ['html', { open: 'never' }],
    // Na pipeline: falhas anotadas no PR e números para o resumo da execução.
    ...(process.env.CI ? [['github'] as [string], ['json', { outputFile: 'test-results/resultado.json' }] as [string, object]] : []),
    ...(process.env.PAINEL ? [['./support/painel/reporter.ts'] as [string]] : []),
  ],
  use: {
    /** Cada worker recebe a sua instância em support/fixtures.ts. */
    baseURL: INSTANCIAS[0],
    /** O idioma do navegador muda o formato dos valores e o nome dos meses. */
    locale: 'en-US',
    /** As listas exibem a data no fuso do navegador; a API as grava em meia-noite UTC. */
    timezoneId: 'UTC',
    actionTimeout: 15_000,
    navigationTimeout: 30_000,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'], locale: 'en-US' } }],
});
