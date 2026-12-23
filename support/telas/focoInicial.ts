import type { Page } from '@playwright/test';

/**
 * Sem login, a página põe o foco no painel de login quando termina de carregar.
 * Digitar antes disso manda parte do texto para o campo errado.
 */
export async function esperarFocoInicial(page: Page, pagina: string): Promise<void> {
  await page.waitForURL((url) => url.pathname.includes(`/${pagina}`), { waitUntil: 'load' });
}
