import type { Page } from '@playwright/test';

/** Item do menu "Account Services" e o título da tela que ele abre. */
export const ITENS_DO_MENU = {
  'Open New Account': 'Open New Account',
  'Accounts Overview': 'Accounts Overview',
  'Transfer Funds': 'Transfer Funds',
  'Bill Pay': 'Bill Payment Service',
  'Find Transactions': 'Find Transactions',
  'Update Contact Info': 'Update Profile',
  'Request Loan': 'Apply for a Loan',
} as const;

export type ItemDoMenu = keyof typeof ITENS_DO_MENU;

export function createMenuTela(page: Page) {
  const painel = page.locator('#leftPanel');
  const conteudo = page.locator('#rightPanel');

  return {
    painel,
    saudacao: painel.locator('.smallText'),
    sair: painel.getByRole('link', { name: 'Log Out' }),
    titulo: (nome: string) => conteudo.getByRole('heading', { name: nome, exact: true }),
    /** Mensagens de erro visíveis no conteúdo; os formulários mantêm as demais ocultas no HTML. */
    erros: conteudo.locator('.error:visible'),

    /** Entrada do cliente já logado. */
    async abrirInicio(): Promise<void> {
      await page.goto('index.htm');
    },
    async abrir(item: ItemDoMenu): Promise<void> {
      await painel.getByRole('link', { name: item, exact: true }).click();
    },
    /** As telas buscam os dados depois de abrir; um erro dessa busca só aparece quando a rede sossega. */
    async esperarCarregar(): Promise<void> {
      await page.waitForLoadState('networkidle');
    },
  };
}
