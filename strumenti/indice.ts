/* Riscrive src/exercises/generatori/index.ts. Da lanciare dopo aver aggiunto un file di generatori. */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const cartella = new URL('../src/exercises/generatori/', import.meta.url);
const mappa = JSON.parse(readFileSync(new URL('../content/topics.json', import.meta.url), 'utf8')) as { id: string }[];
const presenti = readdirSync(cartella).flatMap((nome) => /^([A-Z]\d\d)\.ts$/.exec(nome)?.[1] ?? []);

const fuoriMappa = presenti.filter((id) => !mappa.some((argomento) => argomento.id === id));
if (fuoriMappa.length > 0) throw new Error(`Mancano in topics.json: ${fuoriMappa.join(', ')}`);

const ids = mappa.map(({ id }) => id).filter((id) => presenti.includes(id));
const importazioni = ids.toSorted().map((id) => `import { GENERATORI_${id} } from './${id}';\n`).join('');
const elenco = ids.map((id) => `  ...GENERATORI_${id},\n`).join('');
writeFileSync(
  new URL('index.ts', cartella),
  `import type { Generatore } from '../tipi';\n${importazioni}\nexport const GENERATORI: readonly Generatore[] = [\n${elenco}];\n`,
);
console.log(`Indice aggiornato: ${ids.length} argomenti.`);
