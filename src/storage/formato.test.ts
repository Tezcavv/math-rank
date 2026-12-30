import { describe, expect, test } from 'vitest';
import { nuoviProgressi, type Progressi } from '../domain/progressi';
import { DatiNonValidi, leggiFile, leggiFormato, migra, scriviFile } from './formato';

const completi: Progressi = {
  ...nuoviProgressi(),
  materie: {
    ...nuoviProgressi().materie,
    numeri: { stato: null, test: { stima: 1450, esiti: [true] }, domanda: null, registro: [] },
    algebra: {
      stato: {
        elo: 1500,
        divisione: 14,
        piccoDivisione: 15,
        problemiGiocati: 30,
        serie: { domande: ['A05-base:1', 'A05-base:2'], esiti: [true] },
      },
      test: null,
      domanda: { esercizio: 'A05-base:7', inizio: 1000 },
      registro: [
        {
          modo: 'classificata',
          esercizio: 'A05-base:3',
          argomento: 'A05',
          eloEsercizio: 1220,
          esito: 'non-lo-so',
          tempoMs: -20,
          data: '2026-12-29T10:00:00.000Z',
        },
      ],
    },
  },
  padronanza: { A05: 40 },
};

const motivo = (azione: () => unknown): string => {
  try {
    azione();
  } catch (errore) {
    if (errore instanceof DatiNonValidi) return errore.motivo;
    throw errore;
  }
  return 'nessun errore';
};

test('esportare e importare restituisce gli stessi progressi', () => {
  for (const progressi of [nuoviProgressi(), completi]) {
    expect(leggiFile(scriviFile(progressi, new Date(0)))).toEqual(progressi);
  }
});

describe('dati rifiutati', () => {
  const algebra = completi.materie.algebra;
  const conAlgebra = (cambi: object) => ({
    ...completi,
    materie: { ...completi.materie, algebra: { ...algebra, ...cambi } },
  });

  test.each<[string, unknown]>([
    ['vuoto', null],
    ['elenco', []],
    ['senza versione', { ...completi, versione: undefined }],
    ['materia mancante', { ...completi, materie: { algebra } }],
    ['elo non numerico', conAlgebra({ stato: { ...algebra.stato, elo: '1500' } })],
    ['elo sotto il minimo', conAlgebra({ stato: { ...algebra.stato, elo: 499 } })],
    ['divisione inesistente', conAlgebra({ stato: { ...algebra.stato, divisione: 36 } })],
    ['esito sconosciuto', conAlgebra({ registro: [{ ...algebra.registro[0], esito: 'boh' }] })],
    ['più esiti che domande', conAlgebra({ stato: { ...algebra.stato, serie: { domande: [], esiti: [true] } } })],
    ['padronanza oltre 100', { ...completi, padronanza: { A05: 101 } }],
  ])('%s', (_, dati) => expect(motivo(() => leggiFormato(dati))).toBe('formato'));

  test('file che non sono di quest’app', () => {
    for (const testo of ['', 'ciao', '{}', '[]', JSON.stringify({ tipo: 'altro', progressi: completi })]) {
      expect(motivo(() => leggiFile(testo))).toBe('formato');
    }
  });

  test('una versione più recente si distingue da un file rovinato', () => {
    expect(motivo(() => leggiFormato({ ...completi, versione: 6 }))).toBe('futura');
  });
});

describe('dalla versione 1, con il rank Iron', () => {
  const vecchi = (stato: object | null, test: object | null = null) => ({
    ...completi,
    versione: 1,
    materie: { ...completi.materie, algebra: { ...completi.materie.algebra, stato, test } },
  });
  const iron = { elo: 320, divisione: 3, piccoDivisione: 4, problemiGiocati: 12, serie: null };

  test('chi era in Iron passa a Bronze V, gli altri non cambiano', () => {
    expect(leggiFormato(vecchi(iron)).materie.algebra.stato).toEqual({ ...iron, elo: 500, divisione: 5, piccoDivisione: 5 });
    expect(leggiFormato(vecchi(completi.materie.algebra.stato))).toEqual(completi);
    // Margine di retrocessione: Bronze V con meno di 500 Elo.
    const margine = { ...iron, elo: 470, divisione: 5, piccoDivisione: 9 };
    expect(leggiFormato(vecchi(margine)).materie.algebra.stato).toEqual({ ...margine, elo: 500 });
  });

  test('una serie Iron aperta si chiude; anche il test in corso rispetta il minimo', () => {
    const serie = { ...iron, elo: 500, divisione: 4, serie: { domande: [], esiti: [] } };
    expect(leggiFormato(vecchi(serie)).materie.algebra.stato).toMatchObject({ divisione: 5, serie: null });
    expect(leggiFormato(vecchi(null, { stima: 90, esiti: [false] })).materie.algebra.test!.stima).toBe(500);
  });

  test('i dati rovinati restano riconoscibili', () => {
    expect(motivo(() => leggiFormato(vecchi({ ...iron, elo: -5 })))).toBe('formato');
    expect(motivo(() => leggiFormato({ versione: 1 }))).toBe('formato');
  });
});

test('le materie nuove si aggiungono e il resto non cambia', () => {
  const { numeri, algebra, geometria, dati } = completi.materie;
  expect(leggiFormato({ ...completi, versione: 2, materie: { numeri, algebra } })).toEqual(completi);
  expect(leggiFormato({ ...completi, versione: 3, materie: { numeri, algebra, geometria } })).toEqual(completi);
  expect(leggiFormato({ ...completi, versione: 4, materie: { numeri, algebra, geometria, dati } })).toEqual(completi);
});

test('le migrazioni si applicano in ordine', () => {
  const migrazioni = {
    1: (dati: object) => ({ ...dati, a: 1 }),
    2: (dati: object) => ({ ...dati, b: 2 }),
  };
  expect(migra({ versione: 1 }, migrazioni, 3)).toEqual({ versione: 3, a: 1, b: 2 });
  expect(migra({ versione: 3, a: 0 }, migrazioni, 3)).toEqual({ versione: 3, a: 0 });
});
