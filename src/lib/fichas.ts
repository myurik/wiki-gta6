// Listas feitas de fichas (src/data/<coleção>.json): em que página ficam e em que grupos aparecem.
// Coleção nova: um arquivo em src/data e uma entrada aqui. O modelo, a busca e os testes vêm junto.
export interface Grupo {
  id: string;
  nome: string;
  intro?: string;
}

interface Lista {
  rota: string;
  grupos: Grupo[];
}

export const LISTAS = {
  /** Aparecem dentro de cada capítulo. O grupo é o id do capítulo. */
  missoes: {
    rota: '/capitulos/',
    grupos: [1, 2, 3, 4, 5].map((n) => ({ id: `capitulo-${n}`, nome: `Missões do capítulo ${n}` })),
  },
  colecionaveis: {
    rota: '/colecionaveis/',
    grupos: [
      { id: 'meditacao', nome: 'Pontos de meditação', intro: 'São dez lugares. Menos na casa do Jason, cada um vale duas vezes: com o Jason e com a Lucia.' },
      { id: 'leitura', nome: 'Revistas, livros e quadrinhos', intro: 'Um lugar fixo para cada um dos 27. Muitos têm outras cópias, e cada título conta uma vez só.' },
      { id: 'trocas-de-livros', nome: 'Trocas de livros' },
      { id: 'esculturas', nome: 'WAiNK: esculturas', intro: 'São 23. Chegue a pé, abra o WAiNK, enquadre o objeto inteiro e use {r1}.' },
      { id: 'marcos', nome: 'WAiNK: marcos', intro: 'São 31. Para fechar os 100 pontos, complete com as curiosidades, as tags No Flusher e os outdoors do Peewees.' },
      { id: 'naufragios', nome: 'Tesouros do Kenton', intro: 'Começam depois de Island Dreams, com o detector de metal. Entregue os achados na loja dele para o próximo aparecer.' },
    ],
  },
  secundarias: {
    rota: '/missoes-secundarias/',
    grupos: [
      { id: 'qualquer-momento', nome: 'A qualquer momento' },
      { id: 'desde-o-capitulo-1', nome: 'Desde o capítulo 1' },
      { id: 'desde-o-capitulo-2', nome: 'Desde o capítulo 2' },
      { id: 'contatos-novos', nome: 'Contatos novos' },
    ],
  },
  trofeus: {
    rota: '/trofeus/',
    grupos: [
      { id: 'completar', nome: 'Completar e colecionar' },
      { id: 'atividades', nome: 'Atividades e habilidade' },
      { id: 'crimes', nome: 'Crimes e polícia' },
      { id: 'curiosos', nome: 'Escondidos' },
      { id: 'da-historia', nome: 'Da história' },
    ],
  },
  armas: {
    rota: '/armas/',
    grupos: [
      { id: 'pelo-mapa', nome: 'Únicas: soltas pelo mapa' },
      { id: 'segredos', nome: 'Únicas: eventos e segredos' },
      { id: 'da-historia', nome: 'Únicas: nas missões' },
    ],
  },
} satisfies Record<string, Lista>;

export type ColecaoDeFichas = keyof typeof LISTAS;
export const COLECOES = Object.keys(LISTAS) as ColecaoDeFichas[];

export const gruposDe = (colecao: ColecaoDeFichas): Grupo[] => LISTAS[colecao].grupos;

const FECHADOS = { historia: 'mais adiante na história', secundario: 'com spoiler de missão secundária' };

/** Aviso que junta as fichas fechadas de um grupo. O título é só o nome do grupo, sem entregar nada. */
export const avisoDoGrupo = (grupo: Grupo, nivel: 'historia' | 'secundario') => ({
  id: `${grupo.id}-${nivel}`,
  titulo: `${grupo.nome}: ${FECHADOS[nivel]}`,
});
