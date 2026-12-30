import mdx from '@mdx-js/rollup';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import rehypeKatex from 'rehype-katex';
import remarkMath from 'remark-math';
import { defineConfig } from 'vitest/config';
import { offline } from './offline.ts';
import { NOME_APP } from './src/nome.ts';

/** Percorso del sito su GitHub Pages: deve coincidere con il nome del repository. */
const PERCORSO_BASE = '/math-rank/';

export default defineConfig({
  base: PERCORSO_BASE,
  plugins: [
    // Le lezioni .mdx diventano componenti React; le formule $...$ sono convertite durante il build.
    { enforce: 'pre', ...mdx({ remarkPlugins: [remarkMath], rehypePlugins: [rehypeKatex] }) },
    react(),
    tailwindcss(),
    offline(),
    { name: 'nome-app', transformIndexHtml: (html) => html.replaceAll('%NOME_APP%', NOME_APP) },
  ],
  // Il blocco con MathLive (circa 590 kB compressi, con tutti i generatori) si scarica solo quando compare una domanda.
  build: { chunkSizeWarningLimit: 2100 },
  test: { include: ['src/**/*.test.ts', 'content/**/*.test.ts'] },
});
