import { test as base } from '@playwright/test';
import { instanciaDoWorker } from './ambiente';
import { createParabankApi, type TipoDeConta } from './api/parabankApi';
import { BENEFICIARIO, novoCliente, type DadosDoCliente } from './dadosFicticios';
import { anexarObservado } from './evidencias';
import { esperarLargada, exigirSemBloqueio, registrarBloqueio } from './ritmo';
import { transmitirTela } from './painel/telaAoVivo';
import { createAberturaDeContaTela } from './telas/aberturaDeContaTela';
import { createAcessoTela } from './telas/acessoTela';
import { createBuscaTela } from './telas/buscaTela';
import { createEmprestimoTela } from './telas/emprestimoTela';
import { createExtratoTela } from './telas/extratoTela';
import { createFaleConoscoTela } from './telas/faleConoscoTela';
import { createMenuTela } from './telas/menuTela';
import { createPagamentoTela } from './telas/pagamentoTela';
import { createPerfilTela } from './telas/perfilTela';
import { createTransferenciaTela } from './telas/transferenciaTela';
import { createVisaoDeContasTela } from './telas/visaoDeContasTela';

/** Raiz de composição: todo spec importa `test` e `expect` daqui. */

export type App = {
  menu: ReturnType<typeof createMenuTela>;
  acesso: ReturnType<typeof createAcessoTela>;
  visaoDeContas: ReturnType<typeof createVisaoDeContasTela>;
  aberturaDeConta: ReturnType<typeof createAberturaDeContaTela>;
  extrato: ReturnType<typeof createExtratoTela>;
  transferencia: ReturnType<typeof createTransferenciaTela>;
  pagamento: ReturnType<typeof createPagamentoTela>;
  busca: ReturnType<typeof createBuscaTela>;
  perfil: ReturnType<typeof createPerfilTela>;
  emprestimo: ReturnType<typeof createEmprestimoTela>;
  faleConosco: ReturnType<typeof createFaleConoscoTela>;
};

export type ClienteLogado = { id: string; dados: DadosDoCliente; conta: string };

/** Pré-condições montadas pela API. Cada método diz o estado de partida que entrega. */
export type Massa = {
  /** Cliente novo, com uma conta, já logado no navegador do caso. */
  clienteLogado(): Promise<ClienteLogado>;
  /** Cliente novo; o navegador do caso continua sem login. */
  clienteCadastrado(): Promise<DadosDoCliente>;
  /** Abre mais uma conta para o cliente logado e devolve o número. */
  outraConta(cliente: ClienteLogado, tipo?: TipoDeConta): Promise<string>;
  /** Paga ao beneficiário padrão; devolve a descrição que aparece no extrato. */
  pagamento(cliente: ClienteLogado, valor: string): Promise<string>;
};

type Automaticas = { evidencias: void };

export const test = base.extend<{ app: App; massa: Massa } & Automaticas>({
  baseURL: async ({}, use, testInfo) => use(instanciaDoWorker(testInfo.parallelIndex)),

  app: async ({ page }, use) => {
    await use({
      menu: createMenuTela(page),
      acesso: createAcessoTela(page),
      visaoDeContas: createVisaoDeContasTela(page),
      aberturaDeConta: createAberturaDeContaTela(page),
      extrato: createExtratoTela(page),
      transferencia: createTransferenciaTela(page),
      pagamento: createPagamentoTela(page),
      busca: createBuscaTela(page),
      perfil: createPerfilTela(page),
      emprestimo: createEmprestimoTela(page),
      faleConosco: createFaleConoscoTela(page),
    });
  },

  massa: async ({ page, playwright, baseURL }, use) => {
    // `page.request` divide os cookies com o navegador: o cadastro feito por ele já deixa o caso logado.
    const api = createParabankApi(page.request);

    await use({
      async clienteLogado() {
        const dados = novoCliente();
        await api.cadastrar(dados);
        const id = await api.idDoClienteLogado();
        const [conta] = await api.contas(id);
        return { id, dados, conta: String(conta.id) };
      },
      async clienteCadastrado() {
        const dados = novoCliente();
        const isolado = await playwright.request.newContext({ baseURL });
        await createParabankApi(isolado).cadastrar(dados);
        await isolado.dispose();
        return dados;
      },
      outraConta: (cliente, tipo = 'CHECKING') => api.abrirConta(cliente.id, tipo, cliente.conta),
      async pagamento(cliente, valor) {
        await api.pagar(cliente.conta, valor, BENEFICIARIO);
        return `Bill Payment to ${BENEFICIARIO.nome}`;
      },
    });
  },

  /**
   * Reprova o caso verde que não anexou o que observou e, na falha, lista as
   * respostas 429 e 5xx, que separam problema de ambiente de defeito do teste.
   */
  evidencias: [
    async ({ page }, use, testInfo) => {
      const chegada = Date.now();
      await esperarLargada();
      // A espera pela vez não consome o tempo do caso.
      testInfo.setTimeout(testInfo.timeout + Date.now() - chegada);
      exigirSemBloqueio();
      const problemas: string[] = [];
      page.on('response', (r) => {
        if (r.status() === 429) registrarBloqueio(r);
        if (r.status() === 429 || r.status() >= 500) problemas.push(`${r.status()} ${r.request().method()} ${new URL(r.url()).pathname}`);
      });

      await transmitirTela(page, testInfo);

      await use();

      if (testInfo.status !== testInfo.expectedStatus) {
        await anexarObservado('Respostas 429 e 5xx durante o caso', problemas);
        return;
      }
      if (testInfo.status !== 'skipped' && !testInfo.attachments.some((a) => a.contentType === 'application/json')) {
        throw new Error('O caso passou sem anexar os valores observados.');
      }
    },
    { auto: true },
  ],
});

export { expect } from '@playwright/test';
