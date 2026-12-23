import { anexarObservado, criterio } from '../../support/evidencias';
import { diaAnterior } from '../../support/datas';
import { expect, test, type App, type Massa } from '../../support/fixtures';
import { MENSAGENS_DE_BUSCA } from '../../support/telas/buscaTela';

const VALOR_PROCURADO = '12.34';
const OUTRO_VALOR = '7.89';
const VALOR_SEM_TRANSACAO = '77.77';

/** Cliente com dois pagamentos, na tela de busca, com a conta escolhida. */
async function comDoisPagamentos(app: App, massa: Massa) {
  const cliente = await massa.clienteLogado();
  const descricao = await massa.pagamento(cliente, VALOR_PROCURADO);
  await app.visaoDeContas.abrir();
  await app.visaoDeContas.abrirExtrato(cliente.conta);
  const { data } = await app.extrato.lerLancamento(descricao);
  const id = await app.extrato.idDoLancamento(descricao);
  await massa.pagamento(cliente, OUTRO_VALOR);

  await app.menu.abrir('Find Transactions');
  await app.busca.escolherConta(cliente.conta);
  return { data, id };
}

/** Compara o resultado inteiro: uma linha a mais também é erro da busca. */
async function exigirSoOsDoisPagamentos(app: App, data: string) {
  await expect(app.busca.linhas).toHaveCount(2);
  for (const valor of [VALOR_PROCURADO, OUTRO_VALOR]) {
    const linha = app.busca.linhas.filter({ hasText: `$${valor}` });
    await expect(linha).toHaveCount(1);
    await expect(linha).toContainText(data);
  }
}

async function exigirResultadoVazio(app: App) {
  await expect(app.busca.resultado).toBeVisible();
  await expect(app.busca.linhas).toHaveCount(0);
}

test.describe('EX-BT001 - Busca de transações', () => {
  test(
    'CA1 - busca por id mostra só a transação',
    criterio('EX-BT001 CA1', 'Por id: mostra só a transação.', 2),
    async ({ app, massa }) => {
      const { id } = await comDoisPagamentos(app, massa);
      await app.busca.buscarPorId(id);

      await expect(app.busca.linhas).toHaveCount(1);
      await expect(app.busca.linhas).toContainText(`$${VALOR_PROCURADO}`);
      await expect(app.busca.linhas.getByRole('link')).toHaveAttribute('href', new RegExp(`id=${id}$`));

      await anexarObservado('Resultado', { id, linhas: await app.busca.linhas.allInnerTexts() });
    },
  );

  test(
    'CA2 - busca por data mostra só as transações do dia',
    criterio('EX-BT001 CA2', 'Por data: mostra só as transações daquele dia; outro dia não traz nada.', 2),
    async ({ app, massa }) => {
      const { data } = await comDoisPagamentos(app, massa);
      await app.busca.buscarPorData(data);

      await exigirSoOsDoisPagamentos(app, data);
      const encontradas = await app.busca.linhas.allInnerTexts();

      const vespera = diaAnterior(data);
      await app.menu.abrir('Find Transactions');
      await app.busca.buscarPorData(vespera);
      await exigirResultadoVazio(app);

      await anexarObservado('Resultado', { [data]: encontradas, [vespera]: [] });
    },
  );

  test(
    'CA3 - busca por faixa de datas mostra só as transações do período',
    criterio('EX-BT001 CA3', 'Por faixa de datas: mostra só as transações do período; outro período não traz nada.', 2),
    async ({ app, massa }) => {
      const { data } = await comDoisPagamentos(app, massa);
      await app.busca.buscarPorFaixa(data, data);

      await exigirSoOsDoisPagamentos(app, data);
      const encontradas = await app.busca.linhas.allInnerTexts();

      const vespera = diaAnterior(data);
      const antevespera = diaAnterior(vespera);
      await app.menu.abrir('Find Transactions');
      await app.busca.buscarPorFaixa(antevespera, vespera);
      await exigirResultadoVazio(app);

      await anexarObservado('Resultado', { [`${data} a ${data}`]: encontradas, [`${antevespera} a ${vespera}`]: [] });
    },
  );

  test(
    'CA4 - busca por valor mostra a transação e outro valor não traz nada',
    criterio('EX-BT001 CA4', 'Por valor: mostra a transação; outro valor não traz nada.', 2),
    async ({ app, massa }) => {
      await comDoisPagamentos(app, massa);
      await app.busca.buscarPorValor(VALOR_PROCURADO);
      await expect(app.busca.linhas).toHaveCount(1);
      await expect(app.busca.linhas).toContainText(`$${VALOR_PROCURADO}`);
      const encontradas = await app.busca.linhas.allInnerTexts();

      await app.menu.abrir('Find Transactions');
      await app.busca.buscarPorValor(VALOR_SEM_TRANSACAO);
      await exigirResultadoVazio(app);

      await anexarObservado('Resultado', { [VALOR_PROCURADO]: encontradas, [VALOR_SEM_TRANSACAO]: [] });
    },
  );

  test(
    'CA5 - formatos inválidos mostram a mensagem de cada busca',
    criterio('EX-BT001 CA5', 'Formatos inválidos: mensagem própria de cada busca.', 4),
    async ({ app, massa }) => {
      await massa.clienteLogado();
      await app.menu.abrirInicio();
      await app.menu.abrir('Find Transactions');

      await app.busca.buscarPorId('abc');
      await expect(app.busca.erroDoId).toHaveText(MENSAGENS_DE_BUSCA.id);
      await app.busca.buscarPorData('2026/12/22');
      await expect(app.busca.erroDaData).toHaveText(MENSAGENS_DE_BUSCA.data);
      await app.busca.buscarPorFaixa('x', '12-31-2026');
      await expect(app.busca.erroDaFaixa).toHaveText(MENSAGENS_DE_BUSCA.faixa);
      await app.busca.buscarPorValor('abc');
      await expect(app.busca.erroDoValor).toHaveText(MENSAGENS_DE_BUSCA.valor);
      await expect(app.busca.resultado).toBeHidden();

      await anexarObservado('Mensagens', await app.menu.erros.allInnerTexts());
    },
  );
});
