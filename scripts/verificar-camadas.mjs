#!/usr/bin/env node
/**
 * Confere quem importa quem na suíte. Import só de tipo não conta.
 * Arquivo fora das camadas conhecidas é erro, para nada ficar sem checagem.
 *
 *   npm run camadas
 */
import fs from 'node:fs';
import path from 'node:path';

const raiz = path.resolve(process.argv[2] ?? '.');

/** Pelo caminho relativo à raiz; a primeira que casar vence. */
const CAMADAS = [
  ['spec', /^tests\/[^/]+\/[^/]+\.spec\.ts$/],
  ['composicao', /^support\/fixtures\.ts$/],
  ['tela', /^support\/telas\/[^/]+Tela\.ts$/],
  ['apoio de tela', /^support\/telas\/[^/]+\.ts$/],
  ['api', /^support\/api\/[^/]+\.ts$/],
  ['painel', /^support\/painel\/[^/]+\.ts$/],
  ['nucleo', /^support\/[^/]+\.ts$/],
];

const REGRAS = [
  { de: ['spec'], para: ['@playwright/test'], motivo: 'spec importa test e expect de support/fixtures' },
  { de: ['spec'], para: ['api'], motivo: 'spec monta a pré-condição por `massa`, não pela API' },
  { de: ['spec'], para: ['painel'], motivo: 'spec não conhece o painel' },
  { de: ['tela', 'apoio de tela'], para: ['api', 'painel'], motivo: 'tela não chama a API nem conhece o painel' },
  { de: ['tela', 'apoio de tela'], para: ['tela'], motivo: 'uma tela não importa outra; quem junta telas é o spec' },
  { de: ['api', 'nucleo', 'painel'], para: ['tela', 'apoio de tela'], motivo: 'só specs e a composição conhecem telas' },
  { de: ['nucleo'], para: ['api', 'painel'], motivo: 'o núcleo não conhece as outras camadas' },
  { de: ['api'], para: ['painel'], motivo: 'a API não conhece o painel' },
  { de: ['painel'], para: ['api'], motivo: 'o painel não conhece a API' },
  { de: ['tela', 'apoio de tela', 'api', 'nucleo', 'painel'], para: ['composicao', 'spec'], motivo: 'só specs importam support/fixtures' },
];

const IMPORTS = [
  /^\s*import\s+(?<clausula>[^'";]+?)\s+from\s+['"](?<alvo>[^'"]+)['"]/gm,
  /^\s*export\s+(?<clausula>(?:type\s+)?(?:\*[^'";{]*|\{[^}]*\}))\s+from\s+['"](?<alvo>[^'"]+)['"]/gm,
  /^\s*import\s+['"](?<alvo>[^'"]+)['"]/gm,
  /\b(?:import|require)\(\s*['"](?<alvo>[^'"]+)['"]\s*\)/g,
];

const camadaDe = (relativo) => CAMADAS.find(([, padrao]) => padrao.test(relativo))?.[0];

function arquivosTs(pasta) {
  return fs
    .readdirSync(path.join(raiz, pasta), { recursive: true })
    .map((nome) => path.posix.join(pasta, String(nome).split(path.sep).join('/')))
    .filter((relativo) => relativo.endsWith('.ts'));
}

function soTipo(clausula = '') {
  if (/^type\s/.test(clausula)) return true;
  const nomes = clausula.match(/^\{([\s\S]*)\}$/)?.[1].split(',').map((n) => n.trim()).filter(Boolean);
  return Boolean(nomes?.length) && nomes.every((n) => n.startsWith('type '));
}

const arquivos = [...arquivosTs('tests'), ...arquivosTs('support')].sort();
const erros = [];

for (const arquivo of arquivos) {
  const origem = camadaDe(arquivo);
  if (!origem) {
    erros.push(`${arquivo}\n    arquivo fora das camadas conhecidas`);
    continue;
  }
  const conteudo = fs.readFileSync(path.join(raiz, arquivo), 'utf8');
  for (const padrao of IMPORTS) {
    for (const achado of conteudo.matchAll(padrao)) {
      const { alvo, clausula } = achado.groups;
      if (soTipo(clausula)) continue;
      const destino = alvo.startsWith('.') ? camadaDe(`${path.posix.join(path.posix.dirname(arquivo), alvo).replace(/\.ts$/, '')}.ts`) : alvo;
      for (const regra of REGRAS) {
        if (regra.de.includes(origem) && regra.para.includes(destino)) erros.push(`${arquivo} -> ${alvo}\n    ${regra.motivo}`);
      }
    }
  }
}

for (const erro of erros) console.error(`✖ ${erro}`);
console.log(`Camadas: ${arquivos.length} arquivos, ${erros.length} erro(s).`);
process.exit(erros.length || !arquivos.length ? 1 : 0);
