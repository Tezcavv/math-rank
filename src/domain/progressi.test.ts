import { expect, test } from 'vitest';
import { aggiornaPadronanza, nuoviProgressi } from './progressi';

test('la padronanza sale da 0 a 100, cala con gli errori e con "Non lo so"', () => {
  let progressi = aggiornaPadronanza(nuoviProgressi(), 'A05', 'corretta');
  expect(progressi.padronanza).toEqual({ A05: 15 });
  for (let i = 0; i < 40; i++) progressi = aggiornaPadronanza(progressi, 'A05', 'corretta');
  expect(progressi.padronanza['A05']).toBe(100);
  expect(aggiornaPadronanza(progressi, 'A05', 'errata').padronanza['A05']).toBe(90);
  expect(aggiornaPadronanza(progressi, 'A05', 'non-lo-so').padronanza['A05']).toBe(90);
  expect(aggiornaPadronanza(nuoviProgressi(), 'A05', 'errata').padronanza['A05']).toBe(0);
});
