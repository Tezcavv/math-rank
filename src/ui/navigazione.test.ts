import { expect, test } from 'vitest';
import { indirizzo, leggiPagina } from './navigazione';

test('gli indirizzi generati portano alla pagina giusta', () => {
  expect(leggiPagina('')).toEqual({ nome: 'home' });
  expect(leggiPagina(indirizzo.home)).toEqual({ nome: 'home' });
  expect(leggiPagina(indirizzo.profilo)).toEqual({ nome: 'profilo' });
  expect(leggiPagina(indirizzo.gioca('algebra'))).toEqual({ nome: 'gioca', materia: 'algebra' });
  expect(leggiPagina(indirizzo.mappa('numeri'))).toEqual({ nome: 'mappa', materia: 'numeri' });
  expect(leggiPagina(indirizzo.lezione('A05'))).toEqual({ nome: 'lezione', argomento: 'A05' });
  expect(leggiPagina(indirizzo.allenamento('A05'))).toEqual({ nome: 'allenamento', argomento: 'A05' });
});

test('gli altri indirizzi non esistono', () => {
  for (const hash of ['#/altro', '#/gioca', '#/gioca/storia', '#/lezione']) {
    expect(leggiPagina(hash)).toEqual({ nome: 'non-trovata' });
  }
});
