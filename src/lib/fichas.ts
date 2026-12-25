// Listas feitas de fichas (src/data/<coleção>.json): em que página ficam e em que grupos aparecem.
// Coleção nova: um arquivo em src/data e uma entrada aqui. O modelo, a busca e os testes vêm junto.
export interface Grupo {
  id: string;
  nome: string;
  intro?: string;
}

interface Lista {
  rota: string;
  /** Singular e plural, para a linha recolhida: "3 troféus de capítulos que você ainda não jogou". */
  item: [string, string];
  grupos: Grupo[];
  /** Rótulo do resumo na ficha, quando ele responde sempre à mesma pergunta. */
  rotulo?: string;
  /** Fichas longas, com passos: uma por linha também no PC. */
  inteira?: true;
  /** No PC, as etiquetas ficam sempre na linha de baixo do nome, em vez de ao lado quando cabem. */
  etiquetasEmbaixo?: true;
  /** Grupos cujas fichas são lugares do mapa (true = todos). Elas ganham o link do mapa. Ver src/lib/mapa-externo.ts. */
  comLugar?: true | readonly string[];
}

export const LISTAS = {
  /** Aparecem dentro de cada capítulo. O grupo é o id do capítulo. */
  missoes: {
    rota: '/capitulos/',
    item: ['missão', 'missões'],
    inteira: true,
    grupos: [1, 2, 3, 4, 5].map((n) => ({ id: `capitulo-${n}`, nome: `Missões do capítulo ${n}` })),
  },
  colecionaveis: {
    rota: '/colecionaveis/',
    item: ['colecionável', 'colecionáveis'],
    comLugar: true,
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
    item: ['missão secundária', 'missões secundárias'],
    inteira: true,
    comLugar: true,
    grupos: [
      { id: 'qualquer-momento', nome: 'A qualquer momento' },
      { id: 'desde-o-capitulo-1', nome: 'Desde o capítulo 1' },
      { id: 'desde-o-capitulo-2', nome: 'Desde o capítulo 2' },
      { id: 'contatos-novos', nome: 'Contatos novos' },
    ],
  },
  trofeus: {
    rota: '/trofeus/',
    item: ['troféu', 'troféus'],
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
    item: ['arma', 'armas'],
    rotulo: 'Onde',
    etiquetasEmbaixo: true,
    grupos: [
      { id: 'pelo-mapa', nome: 'Únicas: soltas pelo mapa' },
      { id: 'segredos', nome: 'Únicas: eventos e segredos' },
      { id: 'da-historia', nome: 'Únicas: nas missões' },
    ],
  },
  especiais: {
    rota: '/veiculos/lista/',
    item: ['veículo', 'veículos'],
    etiquetasEmbaixo: true,
    grupos: [
      { id: 'ultra-luxe', nome: 'Ultra-Luxe' },
      { id: 'street-racer', nome: 'Street Racer' },
      { id: 'stock-car', nome: 'Stock Car' },
      { id: 'race-bikes', nome: 'Race Bikes' },
      { id: 'demolition-derby', nome: 'Demolition Derby' },
      { id: 'mudder', nome: 'Mudder' },
      { id: 'donks', nome: 'Donks' },
      { id: 'lowriders', nome: 'Lowriders' },
      { id: 'hot-rods', nome: 'Hot Rods' },
      { id: 'ripped-shredded', nome: 'Ripped & Shredded' },
      { id: 'retro', nome: 'Retro' },
      { id: 'all-terrain', nome: 'All-Terrain' },
      { id: 'driveshaft-famous', nome: 'DriveShaft Famous' },
      { id: 'chopper', nome: 'Chopper' },
      { id: 'topper', nome: 'Topper' },
      { id: 'blinged-up', nome: 'Blinged Up' },
      { id: 'girlypop', nome: 'Girlypop' },
      { id: 'patriot', nome: 'Patriot' },
      { id: 'swamp-style', nome: 'Swamp Style' },
      { id: 'leonida-man', nome: 'Leonida Man' },
      { id: 'fine-art', nome: 'Fine Art' },
      { id: 'law-order', nome: 'Law & Order' },
      { id: 'clout-chaser', nome: 'Clout Chaser' },
      { id: 'pedal-power', nome: 'Pedal Power' },
      { id: 'throwback', nome: 'Throwback' },
    ],
  },
  garagens: {
    rota: '/veiculos/oficinas/',
    item: ['garagem', 'garagens'],
    comLugar: true,
    grupos: [
      { id: 'a-venda', nome: 'Garagens à venda', intro: 'O aplicativo Vice City Real Estate aparece depois de {cap2:Daily Driver|uma missão do capítulo 2}. As oito juntas custam 160.000.' },
      { id: 'de-graca', nome: 'Garagens de graça' },
    ],
  },
  lojas: {
    rota: '/lojas/',
    item: ['loja', 'lojas'],
    comLugar: true,
    grupos: [
      { id: 'casual', nome: 'Casual e streetwear' },
      { id: 'esportiva', nome: 'Roupa esportiva' },
      { id: 'formal', nome: 'Formal' },
      { id: 'brecho', nome: 'Brechós' },
      { id: 'praia', nome: 'Praia e lembranças' },
      { id: 'calcados', nome: 'Calçados' },
      { id: 'saloes', nome: 'Salões e barbearias' },
      { id: 'tatuagem', nome: 'Tatuagem' },
      { id: 'eletronicos', nome: 'Eletrônicos' },
    ],
  },
  cheats: {
    rota: '/cheats/',
    item: ['cheat', 'cheats'],
    rotulo: 'Efeito',
    grupos: [
      { id: 'jogador', nome: 'Jogador' },
      { id: 'combate', nome: 'Combate' },
      { id: 'veiculos-cheat', nome: 'Veículos' },
      { id: 'ambiente', nome: 'Ambiente' },
      { id: 'filtros', nome: 'Filtros de tela' },
    ],
  },
  codigos: {
    rota: '/codigos/',
    item: ['código', 'códigos'],
    grupos: [
      { id: 'esconderijos', nome: 'Operações ilegais' },
      { id: 'mundo', nome: 'Pelo mapa' },
      { id: 'garagens-codigo', nome: 'Garagens com senha' },
      { id: 'segredos', nome: 'Segredos' },
      { id: 'historia', nome: 'Durante a história' },
    ],
  },
  atividades: {
    rota: '/atividades/',
    item: ['atividade', 'atividades'],
    comLugar: ['tiro', 'pesca', 'esportes', 'sinuca', 'golfe', 'corridas', 'medalhas', 'drones'],
    grupos: [
      { id: 'tiro', nome: 'Estandes de tiro' },
      { id: 'pesca', nome: 'Pesca e caça' },
      { id: 'esportes', nome: 'Basquete' },
      { id: 'sinuca', nome: 'Sinuca' },
      { id: 'golfe', nome: 'Golfe' },
      { id: 'corridas', nome: 'Corridas' },
      { id: 'medalhas', nome: 'Medalhas de corrida' },
      { id: 'drones', nome: 'Corridas de drone', intro: 'Três corridas em cada lugar, com o tempo a bater.' },
      { id: 'desafios', nome: 'Os 80 desafios' },
    ],
  },
} satisfies Record<string, Lista>;

export type ColecaoDeFichas = keyof typeof LISTAS;
export const COLECOES = Object.keys(LISTAS) as ColecaoDeFichas[];

export const listaDe = (colecao: ColecaoDeFichas): Lista => LISTAS[colecao];
export const gruposDe = (colecao: ColecaoDeFichas): Grupo[] => LISTAS[colecao].grupos;

const FECHADOS = { historia: 'mais adiante na história', secundario: 'com spoiler de missão secundária' };

/** Aviso que junta as fichas fechadas de um grupo. O título é só o nome do grupo, sem entregar nada. */
export const avisoDoGrupo = (grupo: Grupo, nivel: 'historia' | 'secundario') => ({
  id: `${grupo.id}-${nivel}`,
  titulo: `${grupo.nome}: ${FECHADOS[nivel]}`,
});

/** Na busca, o título de uma ficha de capítulo futuro: "Troféu de um capítulo que você ainda não jogou". */
export const tituloNeutro = (colecao: ColecaoDeFichas) => {
  const [um] = LISTAS[colecao].item;
  return `${um[0]!.toUpperCase()}${um.slice(1)} de um capítulo que você ainda não jogou`;
};
