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
    searchOptions: { boost: { titulo: 3, chaves: 3, onde: 1.5 } },
  });
  indice.addAll(entradas.map((e, id) => ({ ...e, id })));
  const exata = { prefix: false, fuzzy: false } as const;
  const comeco = { prefix: true, fuzzy: false } as const;
  const parecida = { prefix: true, fuzzy: (termo: string) => (termo.length > 4 ? 0.2 : false), maxFuzzy: 2 } as const;
  return (consulta: string): Resultado[] => {
    const lista: SearchResult[] = [];
    const jaTem = new Set<number>();
    const juntar = (rs: SearchResult[]) => {
      for (const r of rs) if (!jaTem.has(r.id)) (jaTem.add(r.id), lista.push(r));
    };
    // 1. A palavra exata (sem acento), com todas as palavras; depois, palavras que começam assim (quem ainda está digitando).
    juntar(indice.search(consulta, { ...exata, combineWith: 'AND' }));
    juntar(indice.search(consulta, { ...comeco, combineWith: 'AND' }));
    // 2. Se forem poucos, completa com os que têm só parte das palavras, na mesma ordem.
    if (lista.length < 5) {
      juntar(indice.search(consulta, { ...exata, combineWith: 'OR' }));
      juntar(indice.search(consulta, { ...comeco, combineWith: 'OR' }));
    }
    // 3. Erro de digitação só entra quando nada bate: assim "furacao" não traz "duração".
    if (!lista.length) {
      juntar(indice.search(consulta, { ...parecida, combineWith: 'AND' }));
      juntar(indice.search(consulta, { ...parecida, combineWith: 'OR' }));
    }
    return lista as Resultado[];
  };
}
