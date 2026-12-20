// Como os easter eggs aparecem selados, na página e na busca: o nome e uma linha curta. O resto fica fechado.
import type { CollectionEntry } from 'astro:content';

type EasterEgg = CollectionEntry<'easter-eggs'>['data'];

export const PREFIXO = 'Easter egg';

/** Nome curto: o que vem entre parênteses nos dados é detalhe, e só aparece com o card aberto. */
export const nomeCurto = (item: EasterEgg) => item.nome.replace(/ \([^()]*\)$/, '');

export const rotulo = (nome: string) => `${PREFIXO} · ${nome}`;

/** Âncora de fora do card: a busca chega nele fechado. O id do item, sozinho, abre o card. */
export const ancora = (item: EasterEgg) => `segredo-${item.id}`;

const TIPOS: Partial<Record<EasterEgg['categoria'], string>> = {
  recompensa: 'Com recompensa',
  terror: 'Terror e sobrenatural',
  referencia: 'Referência, sem recompensa',
  'sem-passos': 'Ainda sem passos confirmados',
};

/** O que dá, com capítulo e horário. Sem "pista" nos dados, diz só o tipo, para não entregar o conteúdo. */
export function linha(item: EasterEgg): string {
  if (item.pista) return item.pista;
  const { capituloMin: cap } = item;
  const quando = !cap ? '' : cap === 1 ? ': desde o capítulo 1' : cap === 2 ? ': capítulo 2 ou depois' : ': mais adiante na história';
  return TIPOS[item.categoria]! + quando;
}
