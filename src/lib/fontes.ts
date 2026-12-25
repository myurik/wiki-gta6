// Fontes de cada dica: o botão "N fontes" (Fontes.astro) e o painel que ele abre (PainelFontes.astro).

/** "1 fonte" ou "3 fontes". */
export const quantas = (n: number) => `${n} ${n === 1 ? 'fonte' : 'fontes'}`;

/** As mesmas fontes, em qualquer ordem. */
export const mesmasFontes = (a: string[], b: string[]) => [...a].sort().join() === [...b].sort().join();

export const TIPOS = { video: 'Vídeo', materia: 'Matéria', guia: 'Guia da web', geral: 'Informação geral', teste: 'Teste no jogo' } as const;

/** O que o painel precisa de cada fonte. Vai como JSON no fim da página, só com as fontes usadas nela. */
export interface FonteDoPainel {
  titulo: string;
  /** Autor, tipo e data. */
  nota: string;
  /** Endereço original. Sem ele (teste no jogo), o link leva à página Fontes. */
  url?: string | undefined;
  /** Fonte que cita um capítulo futuro: até lá, vale o título neutro e o link vai para a página Fontes. */
  cap?: number | undefined;
  neutro?: string | undefined;
}
