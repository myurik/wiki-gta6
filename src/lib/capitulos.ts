// Spoilers por capítulo: regras usadas no build e no navegador.
// A pessoa escolhe em que capítulo está (1 a 5, ou 6 = terminou o jogo). Sem escolha, vale o 1.

export const FIM = 6;
export const CHAVE_CAPITULO = 'gta6wiki-capitulo';

/** Etiqueta curta: "Cap. 3", ou "Fim do jogo" para o que só vale depois de terminar. */
export const rotuloCap = (cap: number) => (cap >= FIM ? 'Fim do jogo' : `Cap. ${cap}`);

/**
 * Âncora de um item de capítulo futuro. O id normal costuma ter o nome do item, e iria parar no endereço.
 * Ex.: "c3-k2x9a1". Sempre a mesma para o mesmo id.
 */
export const ancoraNeutra = (id: string, cap: number | undefined) => {
  if (!cap || cap < 2) return id;
  let h = 5381;
  for (const c of id) h = ((h * 33) ^ c.charCodeAt(0)) >>> 0;
  return `c${cap}-${h.toString(36)}`;
};

/** Título de fonte que dá para mostrar a todos. O de uma fonte que cita capítulo futuro fica neutro. */
export const tituloDaFonte = (f: { titulo: string; capituloMin?: number | undefined }) =>
  f.capituloMin ? (f.capituloMin >= FIM ? 'Guia sobre o fim do jogo' : `Guia sobre o capítulo ${f.capituloMin}`) : f.titulo;
