/* Stampa un esercizio per ogni tipo, da rileggere. Uso: node strumenti/campioni.ts <argomento> [seme] */
import { runnerImport } from 'vite';

const [inizio, seme = '1'] = process.argv.slice(2);
if (!inizio) throw new Error('Indica un argomento, per esempio B21, oppure solo la lettera B');

// runnerImport carica i moduli dell'app come fa Vite: Node da solo non trova gli import senza estensione.
const { module } = await runnerImport<typeof import('../src/exercises')>('./src/exercises/index.ts');
const suUnaRiga = (testo: string) => testo.replace(/\n+/g, ' / ');

for (const { id, elo } of module.GENERATORI.filter((generatore) => generatore.id.startsWith(inizio))) {
  const { testo, risposta, soluzione } = module.creaEsercizio(id, Number(seme));
  console.log(`[${id}, ${elo}] ${suUnaRiga(testo)}\n  risposta: ${JSON.stringify(risposta)}\n  soluzione: ${suUnaRiga(soluzione)}\n`);
}
