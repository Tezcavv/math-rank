import testi from '../../../content/it/numeri/B02.json';
import { intero, mescola } from '../../domain/casuale';
import { generatore, risultato, testiEsercizi } from '../aiuti';

const t = testiEsercizi(testi);

export const GENERATORI_B02 = [
  generatore('B02-base', 510, (casuale) => {
    const a = intero(casuale, 1, 8);
    const b = intero(casuale, 1, 10 - a);
    const grande = Math.max(a, b);
    const piccolo = Math.min(a, b);
    return {
      testo: t('calcola', { e: `${a} + ${b}` }),
      risposta: risultato(a + b),
      soluzione: t('base.sol', { grande, piccolo, valore: a + b }),
    };
  }),
  generatore('B02-oltre-dieci', 550, (casuale) => {
    const a = intero(casuale, 2, 9);
    const b = intero(casuale, 11 - a, 9);
    const manca = 10 - a;
    return {
      testo: t('calcola', { e: `${a} + ${b}` }),
      risposta: risultato(a + b),
      soluzione: t('dieci.sol', {
        a, b, manca, passaggi: `${a} + ${b} = ${a} + ${manca} + ${b - manca} = 10 + ${b - manca} = ${a + b}`,
      }),
    };
  }),
  generatore('B02-tre-numeri', 585, (casuale) => {
    // Due dei tre numeri fanno 10: conviene sommarli per primi.
    const a = intero(casuale, 1, 9);
    const c = intero(casuale, 2, 9);
    const [n1, n2, n3] = mescola(casuale, [a, 10 - a, c]) as [number, number, number];
    return {
      testo: t('calcola', { e: `${n1} + ${n2} + ${n3}` }),
      risposta: risultato(10 + c),
      soluzione: t('tre.sol', { a, b: 10 - a, c, valore: 10 + c }),
    };
  }),
];
