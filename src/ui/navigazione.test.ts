import { expect, test } from 'vitest';
import { indirizzo, leggiPagina } from './navigazione';

test('gli indirizzi generati portano alla pagina giusta', () => {
  expect(leggiPagina('')).toEqual({ nome: 'home' });
  expect(leggiPagina(indirizzo.home)).toEqual({ nome: 'home' });
  expect(leggiPagina(indirizzo.lezione('A05'))).toEqual({ nome: 'lezione', argomento: 'A05' });
  expect(leggiPagina(indirizzo.allenamento('A05'))).toEqual({ nome: 'allenamento', argomento: 'A05' });
  expect(leggiPagina(indirizzo.classificata)).toEqual({ nome: 'classificata' });
  expect(leggiPagina('#/altro')).toEqual({ nome: 'non-trovata' });
});
