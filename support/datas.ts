/** Dia anterior, no formato MM-DD-YYYY das telas. Em UTC, como o navegador dos testes. */
export function diaAnterior(data: string): string {
  const [mes, dia, ano] = data.split('-').map(Number);
  const [anoAnterior, mesAnterior, diaDoMes] = new Date(Date.UTC(ano, mes - 1, dia - 1)).toISOString().slice(0, 10).split('-');
  return `${mesAnterior}-${diaDoMes}-${anoAnterior}`;
}
