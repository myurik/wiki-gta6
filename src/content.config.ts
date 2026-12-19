import { defineCollection } from 'astro:content';
import { file } from 'astro/loaders';
import { fonte } from './lib/esquemas.ts';

// Cada arquivo novo em src/data vira uma coleção aqui.
export const collections = {
  fontes: defineCollection({ loader: file('src/data/fontes.json'), schema: fonte }),
};
