import type { Page } from '@playwright/test';

export const MENSAGENS_DE_BUSCA = {
  id: 'Invalid transaction ID',
  data: 'Invalid date format',
  faixa: 'Invalid date format',
  valor: 'Invalid amount',
};

export function createBuscaTela(page: Page) {
  return {
    resultado: page.locator('#resultContainer'),
    linhas: page.locator('#transactionBody tr'),
    erroDoId: page.locator('#transactionIdError'),
    erroDaData: page.locator('#transactionDateError'),
    erroDaFaixa: page.locator('#dateRangeError'),
    erroDoValor: page.locator('#amountError'),

    async escolherConta(numero: string): Promise<void> {
      await page.locator('#accountId').selectOption(numero);
    },
    async buscarPorId(id: string): Promise<void> {
      await page.locator('#transactionId').fill(id);
      await page.locator('#findById').click();
    },
    async buscarPorData(data: string): Promise<void> {
      await page.locator('#transactionDate').fill(data);
      await page.locator('#findByDate').click();
    },
    async buscarPorFaixa(de: string, ate: string): Promise<void> {
      await page.locator('#fromDate').fill(de);
      await page.locator('#toDate').fill(ate);
      await page.locator('#findByDateRange').click();
    },
    async buscarPorValor(valor: string): Promise<void> {
      await page.locator('#amount').fill(valor);
      await page.locator('#findByAmount').click();
    },
  };
}
