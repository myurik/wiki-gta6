import { BOTOES, ehBotao, type IdBotao } from './botoes.ts';

export type Pedaco =
  | { tipo: 'texto'; valor: string }
  | { tipo: 'forte'; valor: string }
  | { tipo: 'botao'; valor: IdBotao }
  /** Nome que só aparece para quem já chegou ao capítulo. Antes, aparece o texto neutro. */
  | { tipo: 'capitulo'; cap: number; valor: string; neutro: string };

/** 6 é "depois de terminar o jogo". */
export const neutroPadrao = (cap: number) => (cap >= 6 ? 'uma parte do fim do jogo' : `uma missão do capítulo ${cap}`);

// Entende três marcações: {botao}, **negrito** e {cap3:Nome} ou {cap3:Nome|texto neutro}.
export function lerTexto(texto: string): Pedaco[] {
  return texto
    .split(/(\{[^{}]*\}|\*\*[^*]+\*\*)/)
    .filter(Boolean)
    .map((p): Pedaco => {
      if (p.startsWith('**') && p.endsWith('**') && p.length > 4) {
        return { tipo: 'forte', valor: p.slice(2, -2) };
      }
      if (p.startsWith('{') && p.endsWith('}')) {
        const id = p.slice(1, -1);
        const cap = /^cap([2-6]):([^|]+)(?:\|(.+))?$/.exec(id);
        if (cap) return { tipo: 'capitulo', cap: Number(cap[1]), valor: cap[2]!, neutro: cap[3] ?? neutroPadrao(Number(cap[1])) };
        if (id.startsWith('cap')) throw new Error(`Marca de capítulo inválida: {${id}}. Use {cap3:Nome} ou {cap3:Nome|texto neutro}`);
        if (!ehBotao(id)) throw new Error(`Botão desconhecido no texto: {${id}}`);
        return { tipo: 'botao', valor: id };
      }
      return { tipo: 'texto', valor: p };
    });
}

const SETAS: IdBotao[] = ['cima', 'baixo', 'esquerda', 'direita'];
/** Texto feito só de setas, como um código de cheat: devolve a sequência. */
export const lerSetas = (texto: string) => {
  const partes = lerTexto(texto).filter((p) => p.valor.trim());
  const setas = partes.flatMap((p) => (p.tipo === 'botao' && SETAS.includes(p.valor) ? [p.valor] : []));
  return setas.length > 3 && setas.length === partes.length ? setas : undefined;
};

/**
 * O texto como a pessoa lê, sem as marcações. Com "neutro", os nomes de capítulos futuros viram o texto neutro.
 * Com "manter", as marcas de capítulo ficam (o índice da busca decide depois).
 */
export const semMarcas = (texto: string, modo: 'real' | 'neutro' | 'manter' = 'real') =>
  lerTexto(texto)
    .map((p) => {
      if (p.tipo === 'botao') return BOTOES[p.valor].ps;
      if (p.tipo !== 'capitulo') return p.valor;
      return modo === 'real' ? p.valor : modo === 'neutro' ? p.neutro : `{cap${p.cap}:${p.valor}|${p.neutro}}`;
    })
    .join('');

/** Maior capítulo citado com {capN:...} no texto, ou 1. */
export const capituloDoTexto = (...textos: (string | undefined)[]) =>
  Math.max(1, ...textos.flatMap((t) => (t ? lerTexto(t) : [])).map((p) => (p.tipo === 'capitulo' ? p.cap : 1)));
