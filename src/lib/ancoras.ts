// Links internos para fichas de capítulo futuro usam a âncora neutra (src/lib/capitulos.ts).
import { ancoraNeutra } from './capitulos.ts';
import { listar } from './dados.ts';
import { COLECOES } from './fichas.ts';

let capitulos: Promise<Map<string, number | undefined>> | undefined;

/** "/capitulos/#nome-da-missao" vira "/capitulos/#c2-abc123" quando a missão é do capítulo 2 em diante. */
export async function rotaSegura(rota: string) {
  const [caminho = '', ancora] = rota.split('#');
  if (!ancora) return rota;
  capitulos ??= Promise.all(COLECOES.map((c) => listar(c))).then((l) => new Map(l.flat().map((f) => [f.id, f.capituloMin])));
  return `${caminho}#${ancoraNeutra(ancora, (await capitulos).get(ancora))}`;
}
