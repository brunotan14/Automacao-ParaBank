export const SITE_PUBLICO = 'https://parabank.parasoft.com/parabank/';

/**
 * Endereços do ParaBank, um por worker, separados por vírgula em BASE_URLS. O
 * produto recusa operações simultâneas de clientes diferentes, então dois
 * workers na mesma instância derrubariam um ao outro.
 */
export const INSTANCIAS = (process.env.BASE_URLS || SITE_PUBLICO).split(',').map((url) => url.trim());

export const noSitePublico = INSTANCIAS.includes(SITE_PUBLICO);

export const instanciaDoWorker = (indice: number): string => INSTANCIAS[indice % INSTANCIAS.length];
