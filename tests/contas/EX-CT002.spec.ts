import type { TipoDeConta } from '../../support/api/parabankApi';
import { anexarObservado, criterio } from '../../support/evidencias';
import { expect, test } from '../../support/fixtures';

const DEPOSITO_INICIAL = 100_00;

const CASOS: { ca: string; tipo: TipoDeConta; texto: string }[] = [
  { ca: 'CA1', tipo: 'CHECKING', texto: 'CHECKING: informa o número; o detalhe mostra tipo e $100.00; a origem cai 100.' },
  { ca: 'CA2', tipo: 'SAVINGS', texto: 'SAVINGS: informa o número; o detalhe mostra tipo e $100.00; a origem cai 100.' },
];

test.describe('EX-CT002 - Abertura de conta', () => {
  for (const { ca, tipo, texto } of CASOS) {
    test(`${ca} - abrir ${tipo} deposita 100 vindos da conta de origem`, criterio(`EX-CT002 ${ca}`, texto, 2), async ({ app, massa }) => {
      const cliente = await massa.clienteLogado();
      await app.visaoDeContas.abrir();
      const antes = await app.visaoDeContas.saldos();

      await app.menu.abrir('Open New Account');
      const nova = await app.aberturaDeConta.abrirConta(tipo, cliente.conta);
      await expect(app.aberturaDeConta.confirmacao).toContainText('Congratulations, your account is now open.');

      await app.aberturaDeConta.abrirDetalheDaNova();
      await expect(app.extrato.campo('Account Number:')).toHaveText(nova);
      await expect(app.extrato.campo('Account Type:')).toHaveText(tipo);
      await expect(app.extrato.campo('Balance:')).toHaveText('$100.00');

      await app.visaoDeContas.abrir();
      const depois = await app.visaoDeContas.saldos();
      expect(depois[nova]).toBe(DEPOSITO_INICIAL);
      expect(depois[cliente.conta]).toBe(antes[cliente.conta] - DEPOSITO_INICIAL);

      await anexarObservado('Saldos em centavos', { nova, tipo, antes, depois });
    });
  }
});
