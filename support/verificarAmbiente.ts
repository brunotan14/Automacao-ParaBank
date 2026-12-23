import { request, type APIRequestContext } from '@playwright/test';
import { INSTANCIAS } from './ambiente';

/** Configuração sob a qual os critérios foram medidos. No site público, qualquer visitante pode mudá-la. */
const CONFIGURACAO_MEDIDA: Record<string, string> = {
  minimumBalance: '100.00',
  loanProcessorThreshold: '20',
};

/**
 * Preflight: falha cedo se uma instância estiver fora do ar e avisa se a
 * configuração mudou. Numa instância nova, a primeira visita cria a base. Só lê
 * a página de administração; nunca envia nada a ela.
 */
export default async function verificarAmbiente(): Promise<void> {
  for (const instancia of INSTANCIAS) {
    const req = await request.newContext({ baseURL: instancia });
    try {
      await verificarInstancia(req, instancia);
    } finally {
      await req.dispose();
    }
  }
}

async function verificarInstancia(req: APIRequestContext, instancia: string): Promise<void> {
  const inicio = await req.get('index.htm');
  if (!inicio.ok()) throw new Error(`Ambiente indisponível: ${instancia} respondeu ${inicio.status()}.`);

  const pagina = await (await req.get('admin.htm')).text();
  for (const [campo, medido] of Object.entries(CONFIGURACAO_MEDIDA)) {
    const atual = pagina.match(new RegExp(`name="${campo}"[^>]*value="([^"]*)"`))?.[1];
    if (atual !== medido) {
      console.warn(`Aviso de ambiente: ${campo} está em "${atual}" em ${instancia}; os critérios foram medidos com "${medido}".`);
    }
  }
}
