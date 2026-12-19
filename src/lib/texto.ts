import { ehBotao, type IdBotao } from './botoes.ts';

export type Pedaco =
  | { tipo: 'texto'; valor: string }
  | { tipo: 'forte'; valor: string }
  | { tipo: 'botao'; valor: IdBotao };

// Entende só duas marcações: {botao} e **negrito**.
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
        if (!ehBotao(id)) throw new Error(`Botão desconhecido no texto: {${id}}`);
        return { tipo: 'botao', valor: id };
      }
      return { tipo: 'texto', valor: p };
    });
}
