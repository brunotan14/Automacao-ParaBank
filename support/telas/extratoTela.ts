import { expect, type Page } from '@playwright/test';

export type LinhaDoExtrato = { data: string; descricao: string; debito: string; credito: string };

export function createExtratoTela(page: Page) {
  const conteudo = page.locator('#rightPanel');
  const tabela = page.locator('#transactionTable');

  return {
    semTransacoes: conteudo.getByText('No transactions found.'),
    lancamentos: (descricao: string) => tabela.locator('tbody tr').filter({ hasText: descricao }),
    /** Valor de um campo do cabeçalho da conta ou do detalhe da transação, pelo rótulo da tela. */
    campo: (rotulo: string) => conteudo.locator('tr').filter({ hasText: rotulo }).locator('td').nth(1),

    async lerLancamento(descricao: string): Promise<LinhaDoExtrato> {
      const linha = tabela.locator('tbody tr').filter({ hasText: descricao });
      await expect(linha).toHaveCount(1);
      const [data, texto, debito, credito] = (await linha.locator('td').allInnerTexts()).map((t) => t.trim());
      return { data, descricao: texto, debito, credito };
    },
    async idDoLancamento(descricao: string): Promise<string> {
      const destino = await tabela.getByRole('link', { name: descricao }).getAttribute('href');
      const id = destino?.match(/id=(\d+)/)?.[1];
      if (!id) throw new Error(`Lançamento "${descricao}" sem link de detalhe`);
      return id;
    },
    async abrirLancamento(descricao: string): Promise<void> {
      await tabela.getByRole('link', { name: descricao }).click();
    },
    async filtrarPorTipo(tipo: 'All' | 'Credit' | 'Debit'): Promise<void> {
      await page.locator('#transactionType').selectOption(tipo);
      await conteudo.getByRole('button', { name: 'Go' }).click();
    },
  };
}
