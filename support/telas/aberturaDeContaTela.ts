import { expect, type Page } from '@playwright/test';
import type { TipoDeConta } from '../api/parabankApi';

export function createAberturaDeContaTela(page: Page) {
  const numeroNovo = page.locator('#newAccountId');

  return {
    confirmacao: page.locator('#openAccountResult'),

    async abrirConta(tipo: TipoDeConta, origem: string): Promise<string> {
      await page.locator('#type').selectOption({ label: tipo });
      await page.locator('#fromAccountId').selectOption(origem);
      await page.getByRole('button', { name: 'Open New Account' }).click();
      await expect(numeroNovo).toHaveText(/^\d+$/);
      return numeroNovo.innerText();
    },
    async abrirDetalheDaNova(): Promise<void> {
      await numeroNovo.click();
    },
  };
}
