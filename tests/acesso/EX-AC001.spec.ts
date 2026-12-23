import { novoCliente } from '../../support/dadosFicticios';
import { anexarObservado, criterio } from '../../support/evidencias';
import { expect, test } from '../../support/fixtures';
import { MENSAGENS_DE_ACESSO } from '../../support/telas/acessoTela';

test.describe('EX-AC001 - Cadastro', () => {
  test(
    'CA1 - dados válidos criam o cliente e entram logado',
    criterio('EX-AC001 CA1', 'Dados válidos: cria o cliente, entra logado e mostra a mensagem de sucesso.', 2),
    async ({ app }) => {
      const cliente = novoCliente();
      await app.acesso.abrirCadastro();
      await app.acesso.preencherCadastro(cliente);
      await app.acesso.enviarCadastro();

      await expect(app.acesso.conteudo).toContainText(MENSAGENS_DE_ACESSO.cadastrado);
      await expect(app.menu.painel).toContainText(`Welcome ${cliente.nome} ${cliente.sobrenome}`);
      await expect(app.menu.sair).toBeVisible();

      await anexarObservado('Cadastro', { usuario: cliente.usuario, conteudo: await app.acesso.conteudo.innerText() });
    },
  );

  test(
    'CA2 - cadastro vazio mostra as 10 mensagens de obrigatoriedade',
    criterio('EX-AC001 CA2', 'Vazio: mostra as 10 mensagens de obrigatoriedade e não cadastra.', 4),
    async ({ app }) => {
      await app.acesso.abrirCadastro();
      await app.acesso.enviarCadastro();

      await expect(app.menu.erros).toHaveText(MENSAGENS_DE_ACESSO.cadastroObrigatorios);
      await expect(app.acesso.conteudo).not.toContainText(MENSAGENS_DE_ACESSO.cadastrado);
      await expect(app.acesso.painelDeLogin).toBeVisible();

      await anexarObservado('Mensagens', await app.menu.erros.allInnerTexts());
    },
  );

  test(
    'CA3 - confirmação de senha diferente é recusada',
    criterio('EX-AC001 CA3', 'Confirmação diferente: "Passwords did not match."', 4),
    async ({ app }) => {
      await app.acesso.abrirCadastro();
      await app.acesso.preencherCadastro(novoCliente(), 'outra-confirmacao');
      await app.acesso.enviarCadastro();

      await expect(app.menu.erros).toHaveText([MENSAGENS_DE_ACESSO.senhasDiferentes]);
      await expect(app.acesso.painelDeLogin).toBeVisible();

      await anexarObservado('Mensagens', await app.menu.erros.allInnerTexts());
    },
  );

  test(
    'CA4 - usuário já existente é recusado',
    criterio('EX-AC001 CA4', 'Usuário já existente: "This username already exists."', 4),
    async ({ app, massa }) => {
      const existente = await massa.clienteCadastrado();
      await app.acesso.abrirCadastro();
      await app.acesso.preencherCadastro({ ...novoCliente(), usuario: existente.usuario });
      await app.acesso.enviarCadastro();

      await expect(app.menu.erros).toHaveText([MENSAGENS_DE_ACESSO.usuarioRepetido]);
      await expect(app.acesso.painelDeLogin).toBeVisible();

      await anexarObservado('Mensagens', { usuario: existente.usuario, erros: await app.menu.erros.allInnerTexts() });
    },
  );
});
