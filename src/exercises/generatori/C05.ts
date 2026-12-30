import testi from '../../../content/it/algebra/C05.json';
import { intero, scegli } from '../../domain/casuale';
import { generatore, risultato, testiEsercizi } from '../aiuti';

const t = testiEsercizi(testi);

export const GENERATORI_C05 = [
  generatore('C05-uguali', 620, (casuale) => {
    const [k, v] = [intero(casuale, 2, 5), intero(casuale, 2, 10)];
    const simbolo = scegli(casuale, ['\\triangle', '\\square', '\\bigcirc']);
    return {
      testo: t('uguali', { somma: Array.from({ length: k }, () => simbolo).join(' + '), tot: k * v, simbolo }),
      risposta: risultato(v),
      soluzione: t('uguali.sol', { k, tot: k * v, valore: v }),
    };
  }),
  generatore('C05-due-simboli', 660, (casuale) => {
    const [a, b] = [intero(casuale, 2, 15), intero(casuale, 2, 15)];
    return {
      testo: t('due', { doppio: 2 * a, somma: a + b }),
      risposta: risultato(b),
      soluzione: t('due.sol', { doppio: 2 * a, somma: a + b, a, valore: b }),
    };
  }),
  generatore('C05-prezzi', 690, (casuale) => {
    const [k, p, q] = [intero(casuale, 2, 5), intero(casuale, 2, 9), intero(casuale, 1, 9)];
    return {
      testo: t(scegli(casuale, ['quaderni', 'biglietti'] as const), { k, tot: k * p, somma: p + q }),
      risposta: risultato(q),
      soluzione: t('prezzi.sol', { k, tot: k * p, p, somma: p + q, valore: q }),
    };
  }),
  generatore('C05-tre-simboli', 755, (casuale) => {
    const [a, b, c] = [intero(casuale, 2, 10), intero(casuale, 2, 10), intero(casuale, 2, 10)];
    return {
      testo: t('tre', { r1: 3 * a, r2: a + 2 * b, r3: b + c }),
      risposta: risultato(c),
      soluzione: t('tre.sol', { r1: 3 * a, r2: a + 2 * b, r3: b + c, a, b, doppio: 2 * b, valore: c }),
    };
  }),
];
