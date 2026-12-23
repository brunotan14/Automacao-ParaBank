import type { Page } from '@playwright/test';
import type { Beneficiario } from '../dadosFicticios';

export const MENSAGENS_DE_PAGAMENTO = {
  obrigatorios: [
    'Payee name is required.',
    'Address is required.',
    'City is required.',
    'State is required.',
    'Zip Code is required.',
    'Phone number is required.',
    'Account number is required.',
    'Account number is required.',
    'The amount cannot be empty.',
  ],
  contasDiferentes: 'The account numbers do not match.',
  naoNumericos: ['Please enter a valid number.', 'Please enter a valid number.', 'Please enter a valid amount.'],
};

export function createPagamentoTela(page: Page) {
  const formulario = page.locator('#billpayForm');

  return {
    formulario,
    confirmacao: page.locator('#billpayResult'),

    async preencher(beneficiario: Beneficiario, valor: string, origem: string, verificacao = beneficiario.conta): Promise<void> {
      await formulario.locator('[name="payee.name"]').fill(beneficiario.nome);
      await formulario.locator('[name="payee.address.street"]').fill(beneficiario.endereco);
      await formulario.locator('[name="payee.address.city"]').fill(beneficiario.cidade);
      await formulario.locator('[name="payee.address.state"]').fill(beneficiario.estado);
      await formulario.locator('[name="payee.address.zipCode"]').fill(beneficiario.cep);
      await formulario.locator('[name="payee.phoneNumber"]').fill(beneficiario.telefone);
      await formulario.locator('[name="payee.accountNumber"]').fill(beneficiario.conta);
      await formulario.locator('[name="verifyAccount"]').fill(verificacao);
      await formulario.locator('[name="amount"]').fill(valor);
      await formulario.locator('[name="fromAccountId"]').selectOption(origem);
    },
    async enviar(): Promise<void> {
      await formulario.getByRole('button', { name: 'Send Payment' }).click();
    },
  };
}
