import { describe, expect, test } from 'vitest';
import { nuoviProgressi, type Progressi } from '../domain/progressi';
import { DatiNonValidi, leggiFile, leggiFormato, migra, scriviFile } from './formato';

const completi: Progressi = {
  ...nuoviProgressi(),
  materie: {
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
    ['elo negativo', conAlgebra({ stato: { ...algebra.stato, elo: -1 } })],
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
    expect(motivo(() => leggiFormato({ ...completi, versione: 2 }))).toBe('futura');
  });
});

test('le migrazioni si applicano in ordine', () => {
  const migrazioni = {
    1: (dati: object) => ({ ...dati, a: 1 }),
    2: (dati: object) => ({ ...dati, b: 2 }),
  };
  expect(migra({ versione: 1 }, migrazioni, 3)).toEqual({ versione: 3, a: 1, b: 2 });
  expect(migra({ versione: 3, a: 0 }, migrazioni, 3)).toEqual({ versione: 3, a: 0 });
});
