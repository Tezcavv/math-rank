import { expect, test } from 'vitest';
import { nuovoTest, rispondiAlTest, statoDaTest, testFinito, type StatoTest } from './testIniziale';

/** Ripete le risposte finché il test non finisce. */
const gioca = (risposta: (indice: number) => boolean): StatoTest => {
  let stato = nuovoTest();
  while (!testFinito(stato)) stato = rispondiAlTest(stato, risposta(stato.esiti.length));
  return stato;
};

test('i passi sono decrescenti e poi restano a 40', () => {
  let stato = nuovoTest();
  const passi: number[] = [];
  for (let i = 0; i < 10; i++) {
    const dopo = rispondiAlTest(stato, i % 2 === 0);
    passi.push(Math.abs(dopo.stima - stato.stima));
    stato = dopo;
  }
  expect(passi).toEqual([250, 200, 160, 130, 100, 80, 60, 50, 40, 40]);
});

test('con risposte alterne finisce a 10 domande', () => {
  expect(gioca((i) => i % 2 === 0).esiti).toHaveLength(10);
});

test('tutte corrette: 15 domande e Gold I, il limite massimo', () => {
  const stato = gioca(() => true);
  expect(stato.esiti).toHaveLength(15);
  expect(statoDaTest(stato)).toEqual({
    elo: 1900,
    divisione: 19,
    piccoDivisione: 19,
    problemiGiocati: 0,
    serie: null,
  });
});

test('una materia che inizia da Silver assegna almeno Silver V', () => {
  let test = nuovoTest();
  while (!testFinito(test)) test = rispondiAlTest(test, false, 10);
  expect(statoDaTest(test)).toMatchObject({ elo: 1000, divisione: 10 });
});

test('tutte errate: Bronze V, non sotto 500', () => {
  expect(gioca(() => false).stima).toBe(500);
  expect(statoDaTest(gioca(() => false)).divisione).toBe(5);
});

test('prosegue oltre la decima finché gli ultimi 4 esiti sono uguali', () => {
  expect(gioca((i) => i !== 11).esiti).toHaveLength(12);
});

test('rispetta l’ordine delle operazioni', () => {
  expect(() => statoDaTest(nuovoTest())).toThrow();
  expect(() => rispondiAlTest(gioca(() => true), true)).toThrow();
});
