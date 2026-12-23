import { anexarObservado, criterio } from '../../support/evidencias';
import { expect, test } from '../../support/fixtures';

const VALOR_PAGO = '12.34';

test.describe('EX-CT003 - Extrato', () => {
  test(
    'CA1 - o pagamento aparece no extrato como débito',
    criterio('EX-CT003 CA1', 'Após um pagamento, o extrato mostra descrição e valor em Debit.', 2),
    async ({ app, massa }) => {
      const cliente = await massa.clienteLogado();
      const descricao = await massa.pagamento(cliente, VALOR_PAGO);

      await app.visaoDeContas.abrir();
      await app.visaoDeContas.abrirExtrato(cliente.conta);
      await expect(app.extrato.lancamentos(descricao)).toHaveCount(1);
      const lancamento = await app.extrato.lerLancamento(descricao);

      expect(lancamento).toMatchObject({ descricao, debito: `$${VALOR_PAGO}`, credito: '' });

      await anexarObservado('Lançamento', lancamento);
    },
  );

  test(
    'CA2 - filtrar por Credit numa conta só com débito não traz transações',
    criterio('EX-CT003 CA2', 'Filtro Credit numa conta só com débito: "No transactions found."', 4),
    async ({ app, massa }) => {
      const cliente = await massa.clienteLogado();
      const descricao = await massa.pagamento(cliente, VALOR_PAGO);

      await app.visaoDeContas.abrir();
      await app.visaoDeContas.abrirExtrato(cliente.conta);
      await expect(app.extrato.lancamentos(descricao)).toHaveCount(1);
      await app.extrato.filtrarPorTipo('Credit');

      await expect(app.extrato.semTransacoes).toBeVisible();
      await expect(app.extrato.lancamentos(descricao)).toHaveCount(0);

      await anexarObservado('Filtro', { tipo: 'Credit', mensagem: await app.extrato.semTransacoes.innerText() });
    },
  );

  test(
    'CA3 - o detalhe da transação repete os dados da lista',
    criterio('EX-CT003 CA3', 'O detalhe mostra o mesmo id, descrição, tipo e valor da lista.', 2),
    async ({ app, massa }) => {
      const cliente = await massa.clienteLogado();
      const descricao = await massa.pagamento(cliente, VALOR_PAGO);

      await app.visaoDeContas.abrir();
      await app.visaoDeContas.abrirExtrato(cliente.conta);
      const id = await app.extrato.idDoLancamento(descricao);
      const lancamento = await app.extrato.lerLancamento(descricao);
      await app.extrato.abrirLancamento(descricao);

      await expect(app.extrato.campo('Transaction ID:')).toHaveText(id);
      await expect(app.extrato.campo('Description:')).toHaveText(lancamento.descricao);
      await expect(app.extrato.campo('Type:')).toHaveText('Debit');
      await expect(app.extrato.campo('Amount:')).toHaveText(lancamento.debito);

      await anexarObservado('Lista e detalhe', { id, lancamento });
    },
  );
});
