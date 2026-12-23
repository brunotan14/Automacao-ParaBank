import type { Page } from '@playwright/test';

export const MENSAGENS_DE_EMPRESTIMO = {
  aprovado: 'Congratulations, your loan has been approved.',
  entradaSemSaldo: 'You do not have sufficient funds for the given down payment.',
  valorAlto: 'We cannot grant a loan in that amount with your available funds.',
};

export function createEmprestimoTela(page: Page) {
  const resultado = page.locator('#requestLoanResult');

  return {
    resultado,
    situacao: resultado.locator('#loanStatus'),
    contaNova: resultado.locator('#newAccountId'),

    async pedir(valor: string, entrada: string, origem: string): Promise<void> {
      await page.locator('#fromAccountId').selectOption(origem);
      await page.locator('#amount').fill(valor);
      await page.locator('#downPayment').fill(entrada);
      await page.getByRole('button', { name: 'Apply Now' }).click();
    },
  };
}
