import { anexarObservado, criterio } from '../../support/evidencias';
import { expect, test } from '../../support/fixtures';

const VALOR = '25.75';
const VALOR_EM_CENTAVOS = 25_75;

test.describe('EX-TF001 - Transferência', () => {
  test(
    'CA1 - valor válido sai da origem e entra no destino',
    criterio('EX-TF001 CA1', 'Valor válido: confirma; origem cai e destino sobe o mesmo valor.', 2),
    async ({ app, massa }) => {
      const cliente = await massa.clienteLogado();
      const destino = await massa.outraConta(cliente);
      await app.visaoDeContas.abrir();
      const antes = await app.visaoDeContas.saldos();

      await app.menu.abrir('Transfer Funds');
      await app.transferencia.transferir(VALOR, cliente.conta, destino);
      await expect(app.transferencia.confirmacao).toContainText('Transfer Complete!');
      await expect(app.transferencia.confirmacao).toContainText(
        `$${VALOR} has been transferred from account #${cliente.conta} to account #${destino}.`,
      );

      await app.visaoDeContas.abrir();
      const depois = await app.visaoDeContas.saldos();
      expect(depois[cliente.conta]).toBe(antes[cliente.conta] - VALOR_EM_CENTAVOS);
      expect(depois[destino]).toBe(antes[destino] + VALOR_EM_CENTAVOS);

      await anexarObservado('Saldos em centavos', { antes, depois });
    },
  );

  test(
    'CA2 - a transferência aparece no extrato das duas contas',
    criterio('EX-TF001 CA2', 'A mesma transferência aparece no extrato das duas contas.', 2),
    async ({ app, massa }) => {
      const cliente = await massa.clienteLogado();
      const destino = await massa.outraConta(cliente);

      await app.menu.abrirInicio();
      await app.menu.abrir('Transfer Funds');
      await app.transferencia.transferir(VALOR, cliente.conta, destino);
      await expect(app.transferencia.confirmacao).toContainText('Transfer Complete!');

      await app.visaoDeContas.abrir();
      await app.visaoDeContas.abrirExtrato(cliente.conta);
      const enviada = app.extrato.lancamentos('Funds Transfer Sent').filter({ hasText: `$${VALOR}` });
      await expect(enviada).toHaveCount(1);
      const naOrigem = await enviada.innerText();

      await app.visaoDeContas.abrir();
      await app.visaoDeContas.abrirExtrato(destino);
      const recebida = app.extrato.lancamentos('Funds Transfer Received').filter({ hasText: `$${VALOR}` });
      await expect(recebida).toHaveCount(1);

      await anexarObservado('Extratos', { naOrigem, noDestino: await recebida.innerText() });
    },
  );

  test(
    'CA3 - valor vazio ou texto não transfere',
    criterio('EX-TF001 CA3', 'Valor vazio ou texto: não confirma e não muda saldo.', 4),
    async ({ app, massa }) => {
      const cliente = await massa.clienteLogado();
      const destino = await massa.outraConta(cliente);
      await app.visaoDeContas.abrir();
      const antes = await app.visaoDeContas.saldos();

      for (const valor of ['', 'abc']) {
        await test.step(`Tentar transferir "${valor}"`, async () => {
          await app.menu.abrir('Transfer Funds');
          await app.transferencia.transferir(valor, cliente.conta, destino);
          await expect(app.transferencia.erro).toBeVisible();
          await expect(app.transferencia.confirmacao).toBeHidden();
        });
      }

      await app.visaoDeContas.abrir();
      const depois = await app.visaoDeContas.saldos();
      expect(depois).toEqual(antes);

      await anexarObservado('Saldos em centavos', { antes, depois });
    },
  );
});
