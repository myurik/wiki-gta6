import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';

// No GitHub Pages o site fica em /nome-do-repositorio/. Defina BASE_PATH no deploy (etapa 6).
export default defineConfig({
  base: process.env.BASE_PATH || '/',
  trailingSlash: 'always',
  integrations: [mdx()],
});
