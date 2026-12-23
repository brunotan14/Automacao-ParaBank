import type { Page } from '@playwright/test';

export function createTransferenciaTela(page: Page) {
  return {
    confirmacao: page.locator('#showResult'),
    erro: page.locator('#showError'),

    async transferir(valor: string, origem: string, destino: string): Promise<void> {
      await page.locator('#fromAccountId').selectOption(origem);
      await page.locator('#toAccountId').selectOption(destino);
      await page.locator('#amount').fill(valor);
      await page.getByRole('button', { name: 'Transfer' }).click();
    },
  };
}
