// Botões no padrão PlayStation, com o equivalente no Xbox.
// Nos textos dos JSON, escreva {bola}, {l2}, {cima}... e o site desenha o botão.
export const BOTOES = {
  x: { ps: 'X', xbox: 'A' },
  bola: { ps: 'Bola', xbox: 'B' },
  quadrado: { ps: 'Quadrado', xbox: 'X' },
  triangulo: { ps: 'Triângulo', xbox: 'Y' },
  l1: { ps: 'L1', xbox: 'LB' },
  r1: { ps: 'R1', xbox: 'RB' },
  l2: { ps: 'L2', xbox: 'LT' },
  r2: { ps: 'R2', xbox: 'RT' },
  l3: { ps: 'L3', xbox: 'LS' },
  r3: { ps: 'R3', xbox: 'RS' },
  cima: { ps: '↑', xbox: '↑' },
  baixo: { ps: '↓', xbox: '↓' },
  esquerda: { ps: '←', xbox: '←' },
  direita: { ps: '→', xbox: '→' },
  options: { ps: 'Options', xbox: 'Menu' },
} as const;

export type IdBotao = keyof typeof BOTOES;

export const ehBotao = (id: string): id is IdBotao => Object.hasOwn(BOTOES, id);
