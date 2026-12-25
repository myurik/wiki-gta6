// Estrutura completa do site. Uma página só entra no menu quando o arquivo dela existe em src/pages.
const arquivos = Object.keys(import.meta.glob('../pages/**/*.{astro,mdx}'));
const rotas = new Set(
  arquivos.map((a) => a.replace('../pages', '').replace(/\.(astro|mdx)$/, '').replace(/\/index$/, '') + '/'),
);

export interface ItemMenu {
  titulo: string;
  rota: string;
  descricao: string;
}

const grupos: { titulo: string; itens: ItemMenu[] }[] = [
  {
    titulo: 'Começar',
    itens: [
      { titulo: 'Como ler a wiki', rota: '/como-ler/', descricao: 'Etiquetas, botões e avisos de spoiler' },
      { titulo: 'Configurações', rota: '/configuracoes/', descricao: 'O que ajustar antes de jogar' },
      { titulo: 'Controles', rota: '/controles/', descricao: 'O que o jogo não explica' },
      { titulo: 'Primeiras horas', rota: '/primeiras-horas/', descricao: 'O que fazer no capítulo 1' },
    ],
  },
  {
    titulo: 'História',
    itens: [
      { titulo: 'Capítulos', rota: '/capitulos/', descricao: 'Missões e o que cada uma libera' },
      { titulo: 'Missões secundárias', rota: '/missoes-secundarias/', descricao: 'Onde começam e o que dão' },
      { titulo: 'Finais', rota: '/finais/', descricao: 'Com aviso de spoiler' },
    ],
  },
  {
    titulo: 'Personagens',
    itens: [
      { titulo: 'Rotina e atributos', rota: '/rotina/', descricao: 'Treino, comida, foco e pesca' },
      { titulo: 'Jason e Lucia', rota: '/jason-e-lucia/', descricao: 'Relacionamento e troca de personagem' },
      { titulo: 'Perfil criminal', rota: '/perfil-criminal/', descricao: 'Como suas ações contam' },
      { titulo: 'Trajes', rota: '/trajes/', descricao: 'Visuais de fuga e temáticos' },
    ],
  },
  {
    titulo: 'Ação',
    itens: [
      { titulo: 'Dinheiro', rota: '/dinheiro/', descricao: 'Ganhar, guardar e economizar' },
      { titulo: 'Crimes', rota: '/crimes/', descricao: 'Assaltos, invasões e espólios' },
      { titulo: 'Polícia', rota: '/policia/', descricao: 'Como despistar' },
      { titulo: 'Combate e stealth', rota: '/combate/', descricao: 'Tiro, luta e silêncio' },
      { titulo: 'Armas', rota: '/armas/', descricao: 'Números, locais e modificações' },
    ],
  },
  {
    titulo: 'Veículos',
    itens: [
      { titulo: 'Guia de veículos', rota: '/veiculos/', descricao: 'Roubar, consertar e dirigir' },
      { titulo: 'Lista de veículos', rota: '/veiculos/lista/', descricao: 'Categorias e especiais' },
      { titulo: 'Oficinas', rota: '/veiculos/oficinas/', descricao: 'Garagens e especialidades' },
    ],
  },
  {
    titulo: 'Mundo',
    itens: [
      { titulo: 'Mapa', rota: '/mapa/', descricao: 'Qual mapa interativo usar' },
      { titulo: 'Exploração', rota: '/exploracao/', descricao: 'Ler o mapa e achar o que está escondido' },
      { titulo: 'Regiões', rota: '/regioes/', descricao: 'As áreas de Leonida' },
      { titulo: 'Lojas', rota: '/lojas/', descricao: 'Roupas, armas e serviços' },
      { titulo: 'Atividades', rota: '/atividades/', descricao: 'Pesca, caça, esportes e minigames' },
      { titulo: 'Easter eggs', rota: '/easter-eggs/', descricao: 'Segredos com passo a passo' },
    ],
  },
  {
    titulo: '100%',
    itens: [
      { titulo: 'Checklists', rota: '/checklists/', descricao: 'Marque o que já fez' },
      { titulo: 'Colecionáveis', rota: '/colecionaveis/', descricao: 'Tudo que conta para os 100%' },
      { titulo: 'Troféus', rota: '/trofeus/', descricao: 'Dicas para os difíceis' },
      { titulo: 'Cheats', rota: '/cheats/', descricao: 'Como liberar e usar' },
      { titulo: 'Códigos', rota: '/codigos/', descricao: 'Cofres e portas' },
    ],
  },
  {
    titulo: 'Sobre',
    itens: [
      { titulo: 'Pontos a confirmar', rota: '/a-confirmar/', descricao: 'Onde as fontes discordam' },
      { titulo: 'Fontes', rota: '/fontes/', descricao: 'De onde veio cada informação' },
    ],
  },
];

/** Só as páginas que já existem. As planejadas não aparecem em lugar nenhum do site. */
export const menuPronto = grupos
  .map((g) => ({ ...g, itens: g.itens.filter((i) => rotas.has(i.rota)) }))
  .filter((g) => g.itens.length);
/** Título e descrição de uma página pronta. Erro no build se ela não existir. */
export const itemDoMenu = (rota: string): ItemMenu => {
  const item = menuPronto.flatMap((g) => g.itens).find((i) => i.rota === rota);
  if (!item) throw new Error(`Página fora do menu: ${rota}`);
  return item;
};
export const existe = (rota: string) => rotas.has(rota);
/** A rota faz parte do site, mesmo que a página ainda não esteja pronta. */
export const planejada = (rota: string) => grupos.some((g) => g.itens.some((i) => i.rota === rota));
