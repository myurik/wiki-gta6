import { defineCollection } from 'astro:content';
import { file } from 'astro/loaders';
import { capitulo, checklist, configuracao, controle, easterEgg, fonte, guia, pontoAberto, traje } from './lib/esquemas.ts';

// Cada arquivo novo em src/data vira uma coleção aqui, com o mesmo nome do arquivo.
export const collections = {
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
