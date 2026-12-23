import { anexarObservado, criterio } from '../../support/evidencias';
import { expect, test } from '../../support/fixtures';
import { MENSAGENS_DE_EMPRESTIMO } from '../../support/telas/emprestimoTela';

test.describe('EX-EM001 - Empréstimo', () => {
  test(
    'CA1 - empréstimo aprovado cria a conta LOAN e debita a entrada',
    criterio('EX-EM001 CA1', '100 com entrada 20: "Approved", cria conta LOAN de 100 e debita 20.', 2),
    async ({ app, massa }) => {
      const cliente = await massa.clienteLogado();
      await app.visaoDeContas.abrir();
      const antes = await app.visaoDeContas.saldos();

      await app.menu.abrir('Request Loan');
      await app.emprestimo.pedir('100', '20', cliente.conta);
      await expect(app.emprestimo.situacao).toHaveText('Approved');
      await expect(app.emprestimo.resultado).toContainText(MENSAGENS_DE_EMPRESTIMO.aprovado);
      const emprestimo = await app.emprestimo.contaNova.innerText();

      await app.emprestimo.contaNova.click();
      await expect(app.extrato.campo('Account Number:')).toHaveText(emprestimo);
      await expect(app.extrato.campo('Account Type:')).toHaveText('LOAN');
      await expect(app.extrato.campo('Balance:')).toHaveText('$100.00');

      await app.visaoDeContas.abrir();
      const depois = await app.visaoDeContas.saldos();
      expect(depois[emprestimo]).toBe(100_00);
      expect(depois[cliente.conta]).toBe(antes[cliente.conta] - 20_00);

      await anexarObservado('Saldos em centavos', { emprestimo, antes, depois });
    },
  );

  test(
    'CA2 - entrada maior que o saldo é negada',
    criterio('EX-EM001 CA2', 'Entrada maior que o saldo: "Denied" com o motivo; nada muda.', 4),
    async ({ app, massa }) => {
      const cliente = await massa.clienteLogado();
      await app.visaoDeContas.abrir();
      const antes = await app.visaoDeContas.saldos();
      const entrada = String(Math.ceil(antes[cliente.conta] / 100) + 1);

      await app.menu.abrir('Request Loan');
      await app.emprestimo.pedir('100', entrada, cliente.conta);
      await expect(app.emprestimo.situacao).toHaveText('Denied');
      await expect(app.emprestimo.resultado).toContainText(MENSAGENS_DE_EMPRESTIMO.entradaSemSaldo);

      await app.visaoDeContas.abrir();
      const depois = await app.visaoDeContas.saldos();
      expect(depois).toEqual(antes);

      await anexarObservado('Saldos em centavos', { entrada, antes, depois });
    },
  );

  test(
    'CA3 - valor muito acima do saldo é negado',
    criterio('EX-EM001 CA3', 'Valor muito acima do saldo: "Denied"; nada muda.', 4),
    async ({ app, massa }) => {
      const cliente = await massa.clienteLogado();
      await app.visaoDeContas.abrir();
      const antes = await app.visaoDeContas.saldos();
      const valor = String(Math.ceil(antes[cliente.conta] / 100) * 10);

      await app.menu.abrir('Request Loan');
      await app.emprestimo.pedir(valor, '10', cliente.conta);
      await expect(app.emprestimo.situacao).toHaveText('Denied');
      await expect(app.emprestimo.resultado).toContainText(MENSAGENS_DE_EMPRESTIMO.valorAlto);

      await app.visaoDeContas.abrir();
      const depois = await app.visaoDeContas.saldos();
      expect(depois).toEqual(antes);

      await anexarObservado('Saldos em centavos', { valor, antes, depois });
    },
  );
});
