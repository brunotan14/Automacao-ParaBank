import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import type { FullConfig, FullResult, Reporter, Suite, TestCase, TestError, TestResult, TestStep } from '@playwright/test/reporter';
import { arquivoDoQuadro } from './telaAoVivo';

type Situacao = 'pendente' | 'rodando' | 'passou' | 'falhou' | 'pulado';
type Passo = { tipo: 'etapa' | 'acao' | 'verificacao'; texto: string; situacao: 'rodando' | 'ok' | 'erro' };
type Caso = {
  id: string;
  requisito: string;
  titulo: string;
  criterio: string;
  prioridade: string;
  situacao: Situacao;
  inicioMs: number;
  duracaoMs: number;
  passos: Passo[];
  observado: { titulo: string; dados: string }[];
  erro: string;
  quadro: string;
};
type Estado = { inicio: number; fim: number; resultado: string; site: string; erros: string[]; casos: Caso[] };

const PASTA = path.resolve(__dirname, '../../painel-report');
const PAGINA = path.join(__dirname, 'pagina.html');
const TIPO_DO_PASSO: Record<string, Passo['tipo']> = { 'test.step': 'etapa', 'pw:api': 'acao', expect: 'verificacao' };
const INTERVALO_DE_ENVIO_MS = 150;

/** Passos de fixture, como abrir e fechar o navegador, não fazem parte do que o caso testa. */
function ehDeMontagem(passo: TestStep): boolean {
  for (let atual: TestStep | undefined = passo; atual; atual = atual.parent) {
    if (atual.category === 'hook' || atual.category === 'fixture') return true;
  }
  return false;
}

const semCores = (texto: string) => texto.replace(/\u001b\[[0-9;]*m/g, '');
/** Dentro de <script>, um "<" vindo da tela testada poderia encerrar o bloco. */
const comoScript = (estado: Estado) => JSON.stringify(estado).replace(/</g, '\\u003c');

/** Painel local da execução: acompanha ao vivo e, no fim, grava o relatório em painel-report/index.html. */
export default class Painel implements Reporter {
  private estado: Estado = { inicio: Date.now(), fim: 0, resultado: '', site: '', erros: [], casos: [] };
  private passos = new Map<TestStep, Passo>();
  private ouvintes = new Set<http.ServerResponse>();
  private envioAgendado: NodeJS.Timeout | undefined;
  private servidor = http.createServer((req, res) => this.responder(req, res));

  printsToStdio(): boolean {
    return false;
  }

  onBegin(config: FullConfig, suite: Suite): void {
    fs.rmSync(PASTA, { recursive: true, force: true });
    fs.mkdirSync(PASTA, { recursive: true });
    this.estado.site = config.projects[0]?.use.baseURL ?? '';
    this.estado.casos = suite.allTests().map((teste) => ({
      id: teste.id,
      requisito: teste.parent.title,
      titulo: teste.title,
      criterio: teste.annotations.find((a) => a.type === 'requisito')?.description?.replace(/^.*?\(derivado\): /, '') ?? '',
      prioridade: teste.tags.find((tag) => /^@p\d$/.test(tag))?.slice(2) ?? '',
      situacao: 'pendente',
      inicioMs: 0,
      duracaoMs: 0,
      passos: [],
      observado: [],
      erro: '',
      quadro: '',
    }));

    // Só nesta máquina: o painel mostra a tela dos testes.
    this.servidor.listen(0, '127.0.0.1', () => {
      const endereco = this.servidor.address();
      if (!endereco || typeof endereco === 'string') return;
      const url = `http://127.0.0.1:${endereco.port}`;
      console.log(`\nPainel ao vivo: ${url}\n`);
      if (!process.env.PAINEL_SEM_ABRIR) abrirNoNavegador(url);
    });
  }

  onTestBegin(teste: TestCase): void {
    this.caso(teste).situacao = 'rodando';
    this.avisar();
  }

  onStepBegin(teste: TestCase, _resultado: TestResult, passo: TestStep): void {
    const tipo = TIPO_DO_PASSO[passo.category];
    if (!tipo || ehDeMontagem(passo)) return;
    const novo: Passo = { tipo, texto: passo.title, situacao: 'rodando' };
    this.passos.set(passo, novo);
    const caso = this.caso(teste);
    caso.passos.push(novo);
    // Conta do primeiro passo: antes dele o caso só espera a vez de largar.
    caso.inicioMs ||= passo.startTime.getTime();
    this.avisar();
  }

  onStepEnd(teste: TestCase, _resultado: TestResult, passo: TestStep): void {
    const conhecido = this.passos.get(passo);
    if (!conhecido) return;
    conhecido.situacao = passo.error ? 'erro' : 'ok';
    const caso = this.caso(teste);
    caso.duracaoMs = Math.max(caso.duracaoMs, passo.startTime.getTime() + passo.duration - caso.inicioMs);
    this.passos.delete(passo);
    this.avisar();
  }

  onTestEnd(teste: TestCase, resultado: TestResult): void {
    const caso = this.caso(teste);
    caso.situacao = resultado.status === 'skipped' ? 'pulado' : resultado.status === teste.expectedStatus ? 'passou' : 'falhou';
    caso.erro = semCores(resultado.errors.map((e) => e.message ?? '').join('\n\n'));
    caso.observado = resultado.attachments
      .filter((anexo) => anexo.contentType === 'application/json' && anexo.body)
      .map((anexo) => ({ titulo: anexo.name, dados: anexo.body!.toString('utf8') }));
    this.avisar();
  }

  /** Erros fora dos casos, como o site indisponível no preflight. */
  onError(erro: TestError): void {
    this.estado.erros.push(semCores(erro.message ?? 'Erro sem mensagem'));
    this.avisar();
  }

  async onEnd(resultado: FullResult): Promise<void> {
    this.estado.fim = Date.now();
    this.estado.resultado = resultado.status;
    for (const caso of this.estado.casos) {
      const arquivo = arquivoDoQuadro(caso.id);
      if (fs.existsSync(arquivo)) caso.quadro = `data:image/jpeg;base64,${fs.readFileSync(arquivo).toString('base64')}`;
    }
    fs.rmSync(path.join(PASTA, 'quadros'), { recursive: true, force: true });

    const relatorio = path.join(PASTA, 'index.html');
    // Função no replace: "$" nos dados seria interpretado como padrão de substituição.
    fs.writeFileSync(relatorio, fs.readFileSync(PAGINA, 'utf8').replace('/*DADOS*/ null', () => comoScript(this.estado)));
    console.log(`\nRelatório do painel: ${relatorio}\n`);

    clearTimeout(this.envioAgendado);
    // O último envio leva tudo, imagens inclusive: a página aberta continua útil sem o servidor.
    await Promise.all([...this.ouvintes].map((o) => new Promise<void>((pronto) => o.end(this.evento(), () => pronto()))));
    this.servidor.close();
    setTimeout(() => this.servidor.closeAllConnections(), 500).unref();
  }

  private caso(teste: TestCase): Caso {
    return this.estado.casos.find((c) => c.id === teste.id)!;
  }

  private evento(): string {
    return `data: ${JSON.stringify(this.estado)}\n\n`;
  }

  private avisar(): void {
    this.envioAgendado ??= setTimeout(() => {
      this.envioAgendado = undefined;
      for (const ouvinte of this.ouvintes) ouvinte.write(this.evento());
    }, INTERVALO_DE_ENVIO_MS);
  }

  private responder(req: http.IncomingMessage, res: http.ServerResponse): void {
    const url = new URL(req.url ?? '/', 'http://127.0.0.1');

    if (url.pathname === '/eventos') {
      res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store' });
      res.write(this.evento());
      this.ouvintes.add(res);
      req.on('close', () => this.ouvintes.delete(res));
      return;
    }
    if (url.pathname === '/quadro') {
      const caso = this.estado.casos.find((c) => c.id === url.searchParams.get('caso'));
      const arquivo = caso && arquivoDoQuadro(caso.id);
      if (!arquivo || !fs.existsSync(arquivo)) {
        res.writeHead(204).end();
        return;
      }
      res.writeHead(200, { 'Content-Type': 'image/jpeg', 'Cache-Control': 'no-store' }).end(fs.readFileSync(arquivo));
      return;
    }
    if (url.pathname === '/') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }).end(fs.readFileSync(PAGINA));
      return;
    }
    res.writeHead(404).end();
  }
}

function abrirNoNavegador(url: string): void {
  const [comando, ...argumentos] =
    process.platform === 'darwin' ? ['open', url] : process.platform === 'win32' ? ['cmd', '/c', 'start', '', url] : ['xdg-open', url];
  const processo = spawn(comando, argumentos, { stdio: 'ignore', detached: true });
  // Sem navegador para abrir, o endereço no terminal basta.
  processo.on('error', () => undefined);
  processo.unref();
}
