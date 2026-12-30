/* Mostra quali domande escono in ogni divisione di un rank. Uso: node strumenti/simula.ts <materia> <rank> */
import { runnerImport } from 'vite';
import type { Materia } from '../src/domain/progressi';
import type { Rank } from '../src/domain/rank';

const DOMANDE = 400;
const [materia = 'numeri', rank = 'bronze'] = process.argv.slice(2) as [Materia?, Rank?];

const carica = async <T>(percorso: string) => (await runnerImport<T>(percorso)).module;
const { casualeDaSeme } = await carica<typeof import('../src/domain/casuale')>('./src/domain/casuale.ts');
const { attesa } = await carica<typeof import('../src/domain/elo')>('./src/domain/elo.ts');
const { nuoviProgressi } = await carica<typeof import('../src/domain/progressi')>('./src/domain/progressi.ts');
const { indiceDivisione, inizioDivisione } = await carica<typeof import('../src/domain/rank')>('./src/domain/rank.ts');
const { creaCatalogo } = await carica<typeof import('../src/features/gioco/catalogo')>('./src/features/gioco/catalogo.ts');
const { apriDomanda, rispondi } = await carica<typeof import('../src/features/gioco/flusso')>('./src/features/gioco/flusso.ts');
const { esercizioDaId } = await carica<typeof import('../src/exercises')>('./src/exercises/index.ts');

const catalogo = creaCatalogo(materia);
for (const numero of ['V', 'IV', 'III', 'II', 'I'] as const) {
  const divisione = indiceDivisione(rank, numero);
  const elo = inizioDivisione(divisione) + 50;
  // L'Elo resta fermo a metà divisione: interessa che cosa esce lì, non come si sale.
  const stato = { elo, divisione, piccoDivisione: divisione, problemiGiocati: 30, serie: null };
  const casuale = casualeDaSeme(divisione);
  const conteggi = new Map<string, number>();
  const livelli: number[] = [];
  let progressi = { ...nuoviProgressi().materie[materia], stato };
  for (let i = 0; i < DOMANDE; i++) {
    const aperta = apriDomanda(progressi, { catalogo, casuale, adesso: 0 });
    const esercizio = esercizioDaId(aperta.domanda!.esercizio);
    conteggi.set(esercizio.argomento, (conteggi.get(esercizio.argomento) ?? 0) + 1);
    livelli.push(esercizio.elo);
    progressi = { ...rispondi(aperta, 'corretta', 0), stato };
  }
  const successo = livelli.reduce((somma, livello) => somma + attesa(elo, livello), 0) / DOMANDE;
  const argomenti = [...conteggi].toSorted(([a], [b]) => a.localeCompare(b)).map(([id, n]) => `${id} ${Math.round((n / DOMANDE) * 100)}%`);
  console.log(
    `${rank} ${numero}: successo previsto ${Math.round(successo * 100)}%, esercizi da ${Math.min(...livelli)} a ${Math.max(...livelli)}\n  ${argomenti.join(', ')}`,
  );
}
