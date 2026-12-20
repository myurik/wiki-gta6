import { defineCollection } from 'astro:content';
import { file } from 'astro/loaders';
import { capitulo, checklist, configuracao, controle, easterEgg, ficha, fonte, guia, pontoAberto, traje } from './lib/esquemas.ts';
import { COLECOES, type ColecaoDeFichas } from './lib/fichas.ts';

const deFichas = (nome: string) => defineCollection({ loader: file(`src/data/${nome}.json`), schema: ficha });

// Cada arquivo novo em src/data vira uma coleção aqui, com o mesmo nome do arquivo.
export const collections = {
  ...(Object.fromEntries(COLECOES.map((c) => [c, deFichas(c)])) as Record<ColecaoDeFichas, ReturnType<typeof deFichas>>),
  fontes: defineCollection({ loader: file('src/data/fontes.json'), schema: fonte }),
  controles: defineCollection({ loader: file('src/data/controles.json'), schema: controle }),
  configuracoes: defineCollection({ loader: file('src/data/configuracoes.json'), schema: configuracao }),
  trajes: defineCollection({ loader: file('src/data/trajes.json'), schema: traje }),
  'easter-eggs': defineCollection({ loader: file('src/data/easter-eggs.json'), schema: easterEgg }),
  capitulos: defineCollection({ loader: file('src/data/capitulos.json'), schema: capitulo }),
  guias: defineCollection({ loader: file('src/data/guias.json'), schema: guia }),
  checklists: defineCollection({ loader: file('src/data/checklists.json'), schema: checklist }),
  duvidas: defineCollection({ loader: file('src/data/duvidas.json'), schema: pontoAberto }),
};
