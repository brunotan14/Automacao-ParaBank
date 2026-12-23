import { anexarObservado, criterio } from '../../support/evidencias';
import { expect, test } from '../../support/fixtures';
import { ITENS_DO_MENU, type ItemDoMenu } from '../../support/telas/menuTela';

test.describe('EX-FU001 - Fumaça', () => {
  test(
    'CA1 - as 7 telas do menu abrem com o seu título',
    criterio('EX-FU001 CA1', 'Dado um cliente novo, quando abre cada um dos 7 itens do menu, então a tela mostra o seu título, sem erro.', 1),
    async ({ app, massa }) => {
      await massa.clienteLogado();
      await app.menu.abrirInicio();

      const abertas: string[] = [];
      for (const [item, titulo] of Object.entries(ITENS_DO_MENU) as [ItemDoMenu, string][]) {
        await test.step(`Abrir "${item}"`, async () => {
          await app.menu.abrir(item);
          await expect(app.menu.titulo(titulo)).toBeVisible();
          await app.menu.esperarCarregar();
          await expect(app.menu.erros).toHaveCount(0);
          abertas.push(titulo);
        });
      }

      await anexarObservado('Telas abertas', abertas);
    },
  );
});
