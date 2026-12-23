import { expect, type Page } from '@playwright/test';

export const OBRIGATORIOS_DO_PERFIL = [
  'First name is required.',
  'Last name is required.',
  'Address is required.',
  'City is required.',
  'State is required.',
  'Zip Code is required.',
];

export function createPerfilTela(page: Page) {
  const formulario = page.locator('#updateProfileForm');
  const cidade = formulario.locator('[name="customer.address.city"]');
  const telefone = formulario.locator('[name="customer.phoneNumber"]');

  return {
    cidade,
    telefone,
    confirmacao: page.locator('#updateProfileResult'),

    /** O formulário abre vazio e é preenchido depois pela API; digitar antes disso perde o valor. */
    async esperarDadosCarregados(): Promise<void> {
      await expect(cidade).not.toHaveValue('');
    },
    async limparTudo(): Promise<void> {
      for (const campo of await formulario.locator('input[type="text"]').all()) await campo.fill('');
    },
    async enviar(): Promise<void> {
      await formulario.getByRole('button', { name: 'Update Profile' }).click();
    },
  };
}
