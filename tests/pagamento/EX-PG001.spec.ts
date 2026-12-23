import { BENEFICIARIO } from '../../support/dadosFicticios';
import { anexarObservado, criterio } from '../../support/evidencias';
import { expect, test } from '../../support/fixtures';
import { MENSAGENS_DE_PAGAMENTO } from '../../support/telas/pagamentoTela';

const VALOR = '12.34';
const VALOR_EM_CENTAVOS = 12_34;

test.describe('EX-PG001 - Pagamento de contas', () => {
  test(
    'CA1 - pagamento válido confirma e debita a conta',
    criterio('EX-PG001 CA1', 'Dados válidos: confirma beneficiário, valor e conta; debita o valor.', 2),
    async ({ app, massa }) => {
      const cliente = await massa.clienteLogado();
      await app.visaoDeContas.abrir();
      const antes = await app.visaoDeContas.saldos();

      await app.menu.abrir('Bill Pay');
      await app.pagamento.preencher(BENEFICIARIO, VALOR, cliente.conta);
      await app.pagamento.enviar();
      await expect(app.pagamento.confirmacao).toContainText(
        `Bill Payment to ${BENEFICIARIO.nome} in the amount of $${VALOR} from account ${cliente.conta} was successful.`,
      );

      await app.visaoDeContas.abrir();
      const depois = await app.visaoDeContas.saldos();
      expect(depois[cliente.conta]).toBe(antes[cliente.conta] - VALOR_EM_CENTAVOS);

      await anexarObservado('Saldos em centavos', { antes, depois });
    },
  );

  test(
    'CA2 - pagamento vazio mostra as 9 mensagens e não paga',
    criterio('EX-PG001 CA2', 'Vazio: 9 mensagens; não paga.', 4),
    async ({ app, massa }) => {
      await massa.clienteLogado();
      await app.visaoDeContas.abrir();
      const antes = await app.visaoDeContas.saldos();

      await app.menu.abrir('Bill Pay');
      await app.pagamento.enviar();
      await expect(app.menu.erros).toHaveText(MENSAGENS_DE_PAGAMENTO.obrigatorios);
      const mensagens = await app.menu.erros.allInnerTexts();
      await expect(app.pagamento.confirmacao).toBeHidden();

      await app.visaoDeContas.abrir();
      const depois = await app.visaoDeContas.saldos();
      expect(depois).toEqual(antes);

      await anexarObservado('Mensagens e saldos', { mensagens, antes, depois });
    },
  );

  test(
    'CA3 - verificação de conta diferente é recusada',
    criterio('EX-PG001 CA3', 'Verificação de conta diferente: "The account numbers do not match."', 4),
    async ({ app, massa }) => {
      const cliente = await massa.clienteLogado();
      await app.menu.abrirInicio();
      await app.menu.abrir('Bill Pay');
      await app.pagamento.preencher(BENEFICIARIO, VALOR, cliente.conta, '99888');
      await app.pagamento.enviar();

      await expect(app.menu.erros).toHaveText([MENSAGENS_DE_PAGAMENTO.contasDiferentes]);
      await expect(app.pagamento.confirmacao).toBeHidden();

      await anexarObservado('Mensagens', await app.menu.erros.allInnerTexts());
    },
  );

  test(
    'CA4 - conta e valor não numéricos são recusados',
    criterio('EX-PG001 CA4', 'Conta e valor não numéricos: mensagens de número e valor válidos.', 4),
    async ({ app, massa }) => {
      const cliente = await massa.clienteLogado();
      await app.menu.abrirInicio();
      await app.menu.abrir('Bill Pay');
      await app.pagamento.preencher({ ...BENEFICIARIO, conta: 'xyz' }, 'abc', cliente.conta);
      await app.pagamento.enviar();

      await expect(app.menu.erros).toHaveText(MENSAGENS_DE_PAGAMENTO.naoNumericos);
      await expect(app.pagamento.confirmacao).toBeHidden();

      await anexarObservado('Mensagens', await app.menu.erros.allInnerTexts());
    },
  );
});
