import { test } from '@playwright/test';

/** Anexa ao relatório os valores observados na tela. */
export async function anexarObservado(titulo: string, dados: unknown): Promise<void> {
  await test.info().attach(titulo, {
    body: JSON.stringify(dados, null, 2),
    contentType: 'application/json',
  });
}

/** Liga o caso ao critério aprovado no backlog. */
export function criterio(id: string, texto: string, prioridade: 1 | 2 | 3 | 4) {
  return {
    tag: `@p${prioridade}`,
    annotation: { type: 'requisito', description: `${id} (derivado): ${texto}` },
  };
}
