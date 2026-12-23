import { anexarObservado, criterio } from '../../support/evidencias';
import { expect, test } from '../../support/fixtures';
import { MENSAGENS_DE_ACESSO } from '../../support/telas/acessoTela';

test.describe('EX-AC002 - Login e logout', () => {
  test(
    'CA1 - credenciais válidas abrem a visão de contas',
    criterio('EX-AC002 CA1', 'Credenciais válidas: abre "Accounts Overview" com a conta do cliente.', 2),
    async ({ app, massa }) => {
      const cliente = await massa.clienteCadastrado();
      await app.acesso.abrirLogin();
      await app.acesso.entrar(cliente.usuario, cliente.senha);

      await expect(app.menu.titulo('Accounts Overview')).toBeVisible();
      await expect(app.menu.painel).toContainText(`Welcome ${cliente.nome} ${cliente.sobrenome}`);
      await expect(app.visaoDeContas.tabela.getByRole('link')).toHaveCount(1);

      await anexarObservado('Contas exibidas', await app.visaoDeContas.saldos());
    },
  );

  test(
    'CA2 - credenciais inválidas são recusadas',
    criterio('EX-AC002 CA2', 'Credenciais inválidas: mensagem de recusa, sem menu de conta.', 3),
    async ({ app, massa }) => {
      const cliente = await massa.clienteCadastrado();
      await app.acesso.abrirLogin();
      await app.acesso.entrar(cliente.usuario, 'senha-errada');

      await expect(app.menu.erros).toHaveText([MENSAGENS_DE_ACESSO.loginInvalido]);
      await expect(app.menu.sair).toHaveCount(0);

      await anexarObservado('Mensagens', await app.menu.erros.allInnerTexts());
    },
  );

  test(
    'CA3 - login vazio pede usuário e senha',
    criterio('EX-AC002 CA3', 'Vazio: "Please enter a username and password."', 4),
    async ({ app }) => {
      await app.acesso.abrirLogin();
      await app.acesso.entrar('', '');

      await expect(app.menu.erros).toHaveText([MENSAGENS_DE_ACESSO.loginVazio]);
      await expect(app.menu.sair).toHaveCount(0);

      await anexarObservado('Mensagens', await app.menu.erros.allInnerTexts());
    },
  );

  test(
    'CA4 - depois do logout, a visão de contas não mostra contas',
    criterio('EX-AC002 CA4', 'Depois do logout, abrir overview.htm não mostra contas.', 3),
    async ({ app, massa }) => {
      const cliente = await massa.clienteLogado();
      await app.visaoDeContas.abrir();
      await expect(app.visaoDeContas.conta(cliente.conta)).toBeVisible();

      await app.menu.sair.click();
      await expect(app.acesso.painelDeLogin).toBeVisible();
      await app.acesso.abrirContasPelaUrl();

      await expect(app.acesso.painelDeLogin).toBeVisible();
      await expect(app.menu.sair).toHaveCount(0);
      await expect(app.visaoDeContas.tabela).toHaveCount(0);
      await expect(app.acesso.conteudo).not.toContainText(cliente.conta);

      await anexarObservado('Conteúdo após o logout', await app.acesso.conteudo.innerText());
    },
  );
});
