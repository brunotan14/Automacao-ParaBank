import { anexarObservado, criterio } from '../../support/evidencias';
import { expect, test } from '../../support/fixtures';
import { OBRIGATORIOS_DO_CONTATO } from '../../support/telas/faleConoscoTela';

const NOME = 'Teste Argos';

test.describe('EX-CO001 - Fale conosco', () => {
  test(
    'CA1 - mensagem válida agradece pelo nome',
    criterio('EX-CO001 CA1', 'Dados válidos: agradece pelo nome.', 2),
    async ({ app }) => {
      await app.faleConosco.abrir();
      await app.faleConosco.preencher(NOME, 'teste@example.com', '555-0100', 'Mensagem de teste automatizado.');
      await app.faleConosco.enviar();

      await expect(app.faleConosco.conteudo).toContainText(`Thank you ${NOME}`);
      await expect(app.faleConosco.conteudo).toContainText('A Customer Care Representative will be contacting you.');

      await anexarObservado('Confirmação', await app.faleConosco.conteudo.innerText());
    },
  );

  test(
    'CA2 - contato vazio mostra as 4 mensagens',
    criterio('EX-CO001 CA2', 'Vazio: 4 mensagens.', 4),
    async ({ app }) => {
      await app.faleConosco.abrir();
      await app.faleConosco.enviar();

      await expect(app.menu.erros).toHaveText(OBRIGATORIOS_DO_CONTATO);

      await anexarObservado('Mensagens', await app.menu.erros.allInnerTexts());
    },
  );
});
