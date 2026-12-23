import type { Page } from '@playwright/test';
import { esperarFocoInicial } from './focoInicial';

export const OBRIGATORIOS_DO_CONTATO = [
  'Name is required.',
  'Email is required.',
  'Phone is required.',
  'Message is required.',
];

export function createFaleConoscoTela(page: Page) {
  const formulario = page.locator('#contactForm');

  return {
    conteudo: page.locator('#rightPanel'),

    async abrir(): Promise<void> {
      await page.goto('index.htm');
      await page.locator('#footerPanel').getByRole('link', { name: 'Contact Us' }).click();
      await esperarFocoInicial(page, 'contact.htm');
    },
    async preencher(nome: string, email: string, telefone: string, mensagem: string): Promise<void> {
      await formulario.locator('[name="name"]').fill(nome);
      await formulario.locator('[name="email"]').fill(email);
      await formulario.locator('[name="phone"]').fill(telefone);
      await formulario.locator('[name="message"]').fill(mensagem);
    },
    async enviar(): Promise<void> {
      await formulario.getByRole('button', { name: 'Send to Customer Care' }).click();
    },
  };
}
