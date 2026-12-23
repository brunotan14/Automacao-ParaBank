import fs from 'node:fs';
import path from 'node:path';
import type { Page, TestInfo } from '@playwright/test';

const PASTA_DOS_QUADROS = path.resolve(__dirname, '../../painel-report/quadros');

export const arquivoDoQuadro = (idDoCaso: string) => path.join(PASTA_DOS_QUADROS, `${idDoCaso}.jpg`);

/**
 * Grava em disco a tela do caso a cada mudança, para o painel exibir. Usa a
 * transmissão do próprio navegador: não acrescenta requisições ao site.
 */
export async function transmitirTela(page: Page, testInfo: TestInfo): Promise<void> {
  if (!process.env.PAINEL) return;
  const destino = arquivoDoQuadro(testInfo.testId);
  fs.mkdirSync(PASTA_DOS_QUADROS, { recursive: true });

  const sessao = await page.context().newCDPSession(page);
  sessao.on('Page.screencastFrame', ({ data, sessionId }) => {
    // Grava ao lado e renomeia, para o painel nunca ler uma imagem pela metade.
    fs.writeFileSync(`${destino}.tmp`, Buffer.from(data, 'base64'));
    fs.renameSync(`${destino}.tmp`, destino);
    // A confirmação falha quando o navegador já fechou, e aí não há o que transmitir.
    sessao.send('Page.screencastFrameAck', { sessionId }).catch(() => undefined);
  });
  await sessao.send('Page.startScreencast', { format: 'jpeg', quality: 60, maxWidth: 960, maxHeight: 600 });
}
