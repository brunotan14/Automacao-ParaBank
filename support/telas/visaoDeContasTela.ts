import { expect, type Page } from '@playwright/test';
import { emCentavos } from '../dinheiro';

export function createVisaoDeContasTela(page: Page) {
  const tabela = page.locator('#accountTable');
  const linhaDoTotal = tabela.locator('tbody tr').filter({ hasText: 'Total' });

  return {
    tabela,
    conta: (numero: string) => tabela.getByRole('link', { name: numero, exact: true }),

    async abrir(): Promise<void> {
      await page.goto('overview.htm');
      await expect(linhaDoTotal).toBeVisible();
    },
    /** Saldos exibidos, em centavos, por número de conta. */
    async saldos(): Promise<Record<string, number>> {
      const saldos: Record<string, number> = {};
      for (const linha of await tabela.locator('tbody tr').filter({ has: page.getByRole('link') }).all()) {
        const [numero, saldo] = await linha.getByRole('cell').allInnerTexts();
        saldos[numero.trim()] = emCentavos(saldo);
      }
      return saldos;
    },
    async total(): Promise<number> {
      return emCentavos(await linhaDoTotal.getByRole('cell').nth(1).innerText());
    },
    async abrirExtrato(numero: string): Promise<void> {
      await tabela.getByRole('link', { name: numero, exact: true }).click();
    },
  };
}
