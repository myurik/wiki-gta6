// Regras da busca, usadas no navegador e nos testes.
import MiniSearch, { type SearchResult } from 'minisearch';

/** Um resultado possível. Os nomes são curtos porque o arquivo inteiro vai para o navegador. */
export interface Entrada {
  titulo: string;
  texto?: string | undefined;
  /** Página e seção, como "Veículos › Conserto". */
  onde: string;
  /** Endereço sem a base, com a âncora do item. */
  rota: string;
  /** A informação está em "Pontos a confirmar". */
  confirmar?: true | undefined;
  /**
   * Palavras que acham um item fechado, como o nome completo e os títulos das fontes. Nunca vão para o resultado.
   * Só para spoiler secundário, nunca para a história principal.
   */
  chaves?: string | undefined;
  /** O item está fechado: aqui só entra o título do aviso, nunca o conteúdo. */
  aviso?: 'secundario' | 'historia' | undefined;
  /** Easter egg: aparece selado, com o nome e uma linha curta. */
  segredo?: true | undefined;
  /** Capítulo a partir do qual o título e o texto podem aparecer (6 = fim do jogo). Antes, aparece "neutro". */
  cap?: number | undefined;
  neutro?: { titulo: string; texto?: string | undefined } | undefined;
  /** O item inteiro é de um capítulo futuro: aparece selado, com a etiqueta do capítulo. */
  futuro?: true | undefined;
}
export type Resultado = SearchResult & Omit<Entrada, 'chaves'>;

const VAZIAS = new Set(
  'a ao aos as com como da das de do dos e em eu me na nas no nos num numa o onde os ou para pelo pela por pra que se um uma'.split(' '),
);

/** Sem acento, em minúsculas e com o plural em -ões e -ães igual ao singular (furacões = furacão). */
export const normalizar = (palavra: string) =>
  palavra.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[oa]es$/, 'ao');

export function criarBusca(entradas: Entrada[]) {
  const indice = new MiniSearch<Entrada & { id: number }>({
    fields: ['titulo', 'texto', 'onde', 'chaves'],
    storeFields: ['titulo', 'texto', 'onde', 'rota', 'confirmar', 'aviso', 'segredo', 'cap', 'neutro', 'futuro'],
    processTerm: (termo) => {
      const t = normalizar(termo);
      return VAZIAS.has(t) ? null : t;
    },
    searchOptions: {
      boost: { titulo: 3, chaves: 3, onde: 1.5 },
      prefix: true,
      fuzzy: (termo) => (termo.length > 4 ? 0.2 : false),
      maxFuzzy: 2,
    },
  });
  indice.addAll(entradas.map((e, id) => ({ ...e, id })));
  return (consulta: string): Resultado[] => {
    // Primeiro, itens com todas as palavras. Se forem poucos, completa com os que têm só parte delas.
    const todas = indice.search(consulta, { combineWith: 'AND' });
    if (todas.length >= 5) return todas as Resultado[];
    const jaTem = new Set(todas.map((r) => r.id));
    const parte = indice.search(consulta, { combineWith: 'OR' }).filter((r) => !jaTem.has(r.id));
    return [...todas, ...parte] as Resultado[];
  };
}
