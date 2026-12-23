import fs from 'node:fs';
import path from 'node:path';
import { setTimeout as esperar } from 'node:timers/promises';
import type { Response } from '@playwright/test';
import { noSitePublico } from './ambiente';

/**
 * O site público limita requisições: rajadas recebem 429 e bloqueiam por alguns
 * minutos. Contra ele, os casos largam espaçados, seja qual for o número de
 * workers, e a suíte para de insistir se for limitada. Contra outra instância
 * (BASE_URLS), não há espera e o paralelismo é total.
 */
const INTERVALO_ENTRE_LARGADAS_MS = 7_500;
const ESPERA_PADRAO_S = 300;

/** Em arquivo porque cada worker é um processo. O Playwright limpa a pasta a cada execução. */
const PASTA = path.resolve(__dirname, '../test-results');
const PROXIMA_LARGADA = path.join(PASTA, 'proxima-largada.txt');
const TRAVA = path.join(PASTA, 'largada.trava');
const BLOQUEIO = path.join(PASTA, 'bloqueio-429.txt');

const lerInstante = (arquivo: string) => (fs.existsSync(arquivo) ? Number(fs.readFileSync(arquivo, 'utf8')) : 0);

/** Reserva a próxima largada, na ordem de chegada entre os workers, e espera por ela. */
export async function esperarLargada(): Promise<void> {
  if (!noSitePublico) return;
  fs.mkdirSync(PASTA, { recursive: true });
  // Criar pasta é atômico: só um worker por vez passa daqui.
  for (;;) {
    try {
      fs.mkdirSync(TRAVA);
      break;
    } catch (erro) {
      if ((erro as NodeJS.ErrnoException).code !== 'EEXIST') throw erro;
      await esperar(20);
    }
  }
  const largada = Math.max(Date.now(), lerInstante(PROXIMA_LARGADA));
  fs.writeFileSync(PROXIMA_LARGADA, String(largada + INTERVALO_ENTRE_LARGADAS_MS));
  fs.rmdirSync(TRAVA);

  await esperar(Math.max(0, largada - Date.now()));
}

export function registrarBloqueio(resposta: Pick<Response, 'headers'>): void {
  const segundos = Number(resposta.headers()['retry-after']) || ESPERA_PADRAO_S;
  fs.mkdirSync(PASTA, { recursive: true });
  fs.writeFileSync(BLOQUEIO, String(Date.now() + segundos * 1000));
}

/** Falha o caso sem tocar no site enquanto durar o bloqueio pedido por ele. */
export function exigirSemBloqueio(): void {
  const faltam = Math.ceil((lerInstante(BLOQUEIO) - Date.now()) / 1000);
  if (faltam > 0) {
    throw new Error(`Ambiente: o site limitou as requisições (429). Rode de novo daqui a ${faltam} s.`);
  }
}
