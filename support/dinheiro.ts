/** Converte "$1234.50" ou "-$900.00" em centavos, para somar e comparar sem erro de ponto flutuante. */
export function emCentavos(texto: string): number {
  const partes = texto.trim().match(/^(-?)\$(-?)(\d+(?:\.\d+)?)$/);
  if (!partes) throw new Error(`Valor monetário em formato inesperado: "${texto}"`);
  const [, sinalAntes, sinalDepois, numero] = partes;
  const centavos = Math.round(Number(numero) * 100);
  return sinalAntes || sinalDepois ? -centavos : centavos;
}
