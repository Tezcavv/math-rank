/* Raccoglie i disegni degli esercizi in una pagina, da guardare nel browser. Uso: node strumenti/disegni.ts <argomento> <pagina.html> [seme] */
import { writeFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { runnerImport } from 'vite';

const [inizio, pagina, seme = '1'] = process.argv.slice(2);
if (!inizio || !pagina) throw new Error('Indica un argomento e il file da creare, per esempio: G06 disegni.html');

const { module: esercizi } = await runnerImport<typeof import('../src/exercises')>('./src/exercises/index.ts');
const { module: ui } = await runnerImport<typeof import('../src/ui/Disegno')>('./src/ui/Disegno.tsx');

const riquadri = esercizi.GENERATORI.filter(({ id }) => id.startsWith(inizio)).flatMap(({ id }) => {
  const { figura } = esercizi.creaEsercizio(id, Number(seme));
  if (!figura) return [];
  return [`<figure><figcaption>${id}</figcaption>${renderToStaticMarkup(createElement(ui.Disegno, { figura }))}<p>${figura.descrizione}</p></figure>`];
});
writeFileSync(
  pagina,
  `<!doctype html><meta charset="utf-8"><style>
  :root { --color-testo: #eee; --color-bordo: #667; --color-accento: #fc6; --color-superficie: #223; }
  body { display: flex; flex-wrap: wrap; gap: 8px; background: #112; color: #ccc; font: 12px sans-serif; }
  figure { width: 300px; margin: 0; background: #223; } svg { max-width: 100%; }
  .disegno { fill: none; stroke: var(--color-testo); stroke-width: 2; }
  .pieno { fill: #6673; } .tenue { stroke: var(--color-bordo); stroke-width: 1; opacity: 0.6; } .tratteggio { stroke-dasharray: 5 5; }
  .punto { fill: var(--color-accento); stroke: none; }
  text { fill: var(--color-accento); stroke: var(--color-superficie); stroke-width: 4; paint-order: stroke; font: 700 15px sans-serif; }
  </style>${riquadri.join('')}`,
);
console.log(`${riquadri.length} disegni in ${pagina}`);
