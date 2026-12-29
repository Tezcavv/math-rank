import { expect, test } from 'vitest';
import { argomentiAmmessi } from './ammessi';

const argomenti = [10, 10, 10, 10, 10, 11, 11, 14, 15, 16].map((ingresso, i) => ({ id: `T${i}`, ingresso }));
const ingressi = (divisione: number, elenco = argomenti) =>
  argomentiAmmessi(divisione, elenco).map(({ ingresso }) => ingresso);

test('solo gli argomenti in cui si è già entrati', () => {
  expect(ingressi(10)).toEqual([10, 10, 10, 10, 10]);
  expect(ingressi(11)).toEqual([10, 10, 10, 10, 10, 11, 11]);
  expect(Math.max(...ingressi(13))).toBe(11);
  expect(Math.max(...ingressi(14))).toBe(14);
  expect(Math.max(...ingressi(15))).toBe(15);
});

test('se sono meno di 5 il limite si allarga ai più vicini', () => {
  expect(ingressi(10, argomenti.slice(3))).toEqual([10, 10, 11, 11, 14]);
  expect(ingressi(5)).toEqual([10, 10, 10, 10, 10]);
  expect(ingressi(10, argomenti.slice(8))).toEqual([15, 16]);
  expect(ingressi(10, [])).toEqual([]);
});
