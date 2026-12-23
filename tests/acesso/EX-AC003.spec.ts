import { novoCliente } from '../../support/dadosFicticios';
import { anexarObservado, criterio } from '../../support/evidencias';
import { expect, test } from '../../support/fixtures';
import { MENSAGENS_DE_ACESSO } from '../../support/telas/acessoTela';

test.describe('EX-AC003 - Recuperação de login', () => {
  test(
    'CA1 - dados do cliente localizam o login e entram',
    criterio('EX-AC003 CA1', 'Dados do cliente: localiza o login e entra.', 2),
    async ({ app, massa }) => {
      const cliente = await massa.clienteCadastrado();
      await app.acesso.abrirRecuperacao();
      await app.acesso.preencherRecuperacao(cliente);
      await app.acesso.enviarRecuperacao();

      await expect(app.acesso.conteudo).toContainText(MENSAGENS_DE_ACESSO.localizado);
      await expect(app.acesso.conteudo).toContainText(cliente.usuario);
      await expect(app.menu.painel).toContainText(`Welcome ${cliente.nome} ${cliente.sobrenome}`);

      await anexarObservado('Login localizado', { usuario: cliente.usuario, mensagem: MENSAGENS_DE_ACESSO.localizado });
    },
  );

  test(
    'CA2 - dados inexistentes não localizam login',
    criterio('EX-AC003 CA2', 'Dados inexistentes: "The customer information provided could not be found."', 4),
    async ({ app }) => {
      await app.acesso.abrirRecuperacao();
      await app.acesso.preencherRecuperacao(novoCliente());
      await app.acesso.enviarRecuperacao();

      await expect(app.menu.erros).toHaveText([MENSAGENS_DE_ACESSO.naoLocalizado]);
      await expect(app.menu.sair).toHaveCount(0);

      await anexarObservado('Mensagens', await app.menu.erros.allInnerTexts());
    },
  );

  test(
    'CA3 - recuperação vazia mostra as 7 mensagens de obrigatoriedade',
    criterio('EX-AC003 CA3', 'Vazio: 7 mensagens de obrigatoriedade.', 4),
    async ({ app }) => {
      await app.acesso.abrirRecuperacao();
      await app.acesso.enviarRecuperacao();

      await expect(app.menu.erros).toHaveText(MENSAGENS_DE_ACESSO.recuperacaoObrigatorios);

      await anexarObservado('Mensagens', await app.menu.erros.allInnerTexts());
    },
  );
});
