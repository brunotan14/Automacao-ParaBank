import { anexarObservado, criterio } from '../../support/evidencias';
import { expect, test } from '../../support/fixtures';
import { OBRIGATORIOS_DO_PERFIL } from '../../support/telas/perfilTela';

const NOVA_CIDADE = 'Novacity';
const NOVO_TELEFONE = '555-0199';

test.describe('EX-PF001 - Contato do cliente', () => {
  test(
    'CA1 - alterar cidade e telefone confirma e persiste',
    criterio('EX-PF001 CA1', 'Altera cidade e telefone: confirma e persiste ao reabrir.', 2),
    async ({ app, massa }) => {
      await massa.clienteLogado();
      await app.menu.abrirInicio();
      await app.menu.abrir('Update Contact Info');
      await app.perfil.esperarDadosCarregados();
      await app.perfil.cidade.fill(NOVA_CIDADE);
      await app.perfil.telefone.fill(NOVO_TELEFONE);
      await app.perfil.enviar();
      await expect(app.perfil.confirmacao).toContainText(
        'Your updated address and phone number have been added to the system.',
      );

      await app.menu.abrir('Update Contact Info');
      await expect(app.perfil.cidade).toHaveValue(NOVA_CIDADE);
      await expect(app.perfil.telefone).toHaveValue(NOVO_TELEFONE);

      await anexarObservado('Dados ao reabrir', {
        cidade: await app.perfil.cidade.inputValue(),
        telefone: await app.perfil.telefone.inputValue(),
      });
    },
  );

  test(
    'CA2 - contato vazio mostra as 6 mensagens; telefone é opcional',
    criterio('EX-PF001 CA2', 'Vazio: 6 mensagens; telefone é opcional.', 4),
    async ({ app, massa }) => {
      await massa.clienteLogado();
      await app.menu.abrirInicio();
      await app.menu.abrir('Update Contact Info');
      await app.perfil.esperarDadosCarregados();
      await app.perfil.limparTudo();
      await app.perfil.enviar();

      await expect(app.perfil.telefone).toHaveValue('');
      await expect(app.menu.erros).toHaveText(OBRIGATORIOS_DO_PERFIL);
      await expect(app.perfil.confirmacao).toBeHidden();

      await anexarObservado('Mensagens', await app.menu.erros.allInnerTexts());
    },
  );
});
