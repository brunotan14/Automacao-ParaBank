import { anexarObservado, criterio } from '../../support/evidencias';
import { expect, test } from '../../support/fixtures';

test.describe('EX-CT001 - Visão de contas', () => {
  test(
    'CA1 - o total é a soma dos saldos das contas listadas',
    criterio('EX-CT001 CA1', 'Com duas contas: lista as duas e o total é a soma dos saldos.', 2),
    async ({ app, massa }) => {
      const cliente = await massa.clienteLogado();
      const segunda = await massa.outraConta(cliente, 'SAVINGS');

      await app.visaoDeContas.abrir();
      const saldos = await app.visaoDeContas.saldos();
      const total = await app.visaoDeContas.total();

      expect(Object.keys(saldos).sort()).toEqual([cliente.conta, segunda].sort());
      expect(total).toBe(saldos[cliente.conta] + saldos[segunda]);

      await anexarObservado('Saldos em centavos', { saldos, total });
    },
  );
});
