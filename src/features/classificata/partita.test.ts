import { expect, test } from 'vitest';
import { casualeDaSeme } from '../../domain/casuale';
import { candidatiPer } from '../../exercises';
import { apriDomanda, nuovaPartita, rispondi } from './partita';

const candidati = candidatiPer(['A05']);

test('la domanda aperta non si può cambiare senza rispondere', () => {
  const casuale = casualeDaSeme(1);
  const aperta = apriDomanda(nuovaPartita(), candidati, casuale, 0);
  expect(apriDomanda(aperta, candidati, casuale, 10)).toBe(aperta);
});

test('la risposta aggiorna il rank e viene registrata', () => {
  const aperta = apriDomanda(nuovaPartita(), candidati, casualeDaSeme(1), 1000);
  const dopo = rispondi(aperta, 'corretta', 4000);
  expect(dopo.stato.elo).toBeGreaterThan(1200);
  expect(dopo.domanda).toBeNull();
  expect(dopo.registro).toEqual([
    {
      esercizio: aperta.domanda!.esercizio,
      argomento: 'A05',
      eloEsercizio: expect.any(Number),
      esito: 'corretta',
      tempoMs: 3000,
      data: '1970-01-01T00:00:04.000Z',
    },
  ]);
});

test('rispondendo sempre bene si arriva alla serie e le domande si fermano', () => {
  const casuale = casualeDaSeme(3);
  let partita = nuovaPartita();
  for (let i = 0; i < 100 && !partita.stato.serie; i++) {
    partita = rispondi(apriDomanda(partita, candidati, casuale, i), 'corretta', i);
  }
  expect(partita.stato).toMatchObject({ elo: 1500, divisione: 14 });
  expect(apriDomanda(partita, candidati, casuale, 0).domanda).toBeNull();
  expect(new Set(partita.registro.map((risposta) => risposta.esercizio)).size).toBe(partita.registro.length);
});
