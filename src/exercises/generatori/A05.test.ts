import { describe, expect, test } from 'vitest';
import argomenti from '../../../content/topics.json';
import { creaEsercizio, GENERATORI } from '../index';
import type { Esercizio } from '../tipi';
import { verifica } from '../verifica';
import { leggi, type Espressione } from '../verifica/espressione';
import { razionale, uguali, type Razionale } from '../verifica/razionale';
import { valuta } from '../verifica/valuta';

const VARIANTI = 1000;
const generatori = GENERATORI.filter((generatore) => generatore.argomento === 'A05');

const lette = new Map<string, Espressione>();

/** Vero se x rende uguali i due membri. Rilegge l'equazione dal testo mostrato, non dal generatore. */
function verificaEquazione(equazione: string, x: Razionale): boolean {
  // Ogni equazione si legge una volta sola: è la parte lenta del test.
  const letta = lette.get(equazione) ?? leggi(equazione);
  lette.set(equazione, letta);
  if (letta.tipo !== 'uguale') throw new Error(`Non è un'equazione: ${equazione}`);
  const [sinistra, destra] = letta.argomenti.map((membro) => valuta(membro, new Map([['x', x]])));
  if (!sinistra || !destra || !('esatto' in sinistra) || !('esatto' in destra)) {
    throw new Error(`Non calcolabile: ${equazione}`);
  }
  return uguali(sinistra.esatto, destra.esatto);
}

const equazioneNelTesto = ({ testo }: Esercizio) => /\$\$ (.+) \$\$/.exec(testo)![1]!;

/** Le equazioni in x citate nella soluzione, passaggio per passaggio. */
const passaggi = ({ soluzione }: Esercizio) =>
  [...soluzione.matchAll(/\$([^$]*x[^$]*=[^$]*)\$/g)].map((trovato) => trovato[1]!);

describe.each(generatori)('$id', (generatore) => {
  const esercizi = Array.from({ length: VARIANTI }, (_, seme) => creaEsercizio(generatore.id, seme));

  test('la soluzione dichiarata è giusta, unica e accettata', () => {
    for (const esercizio of esercizi) {
      const equazione = equazioneNelTesto(esercizio);
      const { risposta } = esercizio;
      // Un'equazione di primo grado vera in due punti è vera sempre; in nessun punto o in uno solo negli altri casi.
      if (risposta.modo === 'scelta') {
        const interi = Array.from({ length: 41 }, (_, i) => razionale(i - 20));
        const vere = interi.filter((x) => verificaEquazione(equazione, x)).length;
        expect([equazione, vere]).toEqual([equazione, [1, 0, 41][risposta.corretta]]);
        expect(verifica(risposta, String(risposta.corretta)).esito).toBe('corretta');
        continue;
      }
      if (risposta.modo !== 'equivalente' && risposta.modo !== 'forma') throw new Error('Modo non previsto');
      const x = valuta(leggi(risposta.valore));
      if (!x || !('esatto' in x)) throw new Error('Soluzione non esatta');
      expect([equazione, verificaEquazione(equazione, x.esatto)]).toEqual([equazione, true]);
      const altro = razionale(x.esatto.n + x.esatto.d, x.esatto.d);
      expect([equazione, verificaEquazione(equazione, altro)]).toEqual([equazione, false]);
      expect(verifica(risposta, risposta.valore).esito).toBe('corretta');
      expect(verifica(risposta, `x=${risposta.valore}`).esito).toBe('corretta');
      expect(verifica(risposta, `${risposta.valore}+1`).esito).toBe('errata');
    }
  });

  test('ogni passaggio della soluzione è vero per la x trovata', () => {
    for (const esercizio of esercizi) {
      const { risposta } = esercizio;
      if (risposta.modo !== 'equivalente' && risposta.modo !== 'forma') continue;
      const x = valuta(leggi(risposta.valore));
      if (!x || !('esatto' in x)) throw new Error('Soluzione non esatta');
      expect(passaggi(esercizio).length).toBeGreaterThanOrEqual(2);
      for (const passaggio of passaggi(esercizio)) {
        expect([passaggio, verificaEquazione(passaggio, x.esatto)]).toEqual([passaggio, true]);
      }
    }
  });

  test('testo ben scritto, senza segnaposto o segni doppi', () => {
    for (const { testo, soluzione } of esercizi) {
      expect(testo + soluzione).not.toMatch(/\{\{|NaN|undefined|\+-|--|\+\+|(?<![\d])1x|(?<![\d])0x/);
    }
  });

  test('numeri adatti al calcolo a mano e varianti numerose', () => {
    const numeri = esercizi.flatMap(({ testo }) => (testo.match(/\d+/g) ?? []).map(Number));
    expect(Math.max(...numeri)).toBeLessThanOrEqual(200);
    expect(new Set(esercizi.map((esercizio) => esercizio.testo)).size).toBeGreaterThan(500);
  });

  test('stesso seme, stesso esercizio', () => {
    expect(creaEsercizio(generatore.id, 42)).toEqual(creaEsercizio(generatore.id, 42));
  });
});

test('le tre risposte di "quante soluzioni" escono tutte spesso', () => {
  const conteggi = [0, 0, 0];
  for (let seme = 0; seme < VARIANTI; seme++) {
    const { risposta } = creaEsercizio('A05-quante-soluzioni', seme);
    if (risposta.modo === 'scelta') conteggi[risposta.corretta]!++;
  }
  expect(Math.min(...conteggi)).toBeGreaterThan(250);
});

test('almeno 3 difficoltà diverse, entro 150 punti dal livello dell’argomento', () => {
  const base = argomenti.find((argomento) => argomento.id === 'A05')!.elo;
  expect(new Set(generatori.map((generatore) => generatore.elo)).size).toBeGreaterThanOrEqual(3);
  for (const { elo } of generatori) expect(Math.abs(elo - base)).toBeLessThanOrEqual(150);
});
