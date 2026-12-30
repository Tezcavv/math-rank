import testi from '../../../content/it/algebra/C08.json';
import { intero, scegli } from '../../domain/casuale';
import { generatore, risultato, testiEsercizi } from '../aiuti';

const t = testiEsercizi(testi);

export const GENERATORI_C08 = [
  generatore('C08-tabella', 815, (casuale) => {
    const [a, b, n] = [intero(casuale, 2, 9), intero(casuale, 1, 12), intero(casuale, 6, 15)];
    return {
      testo: t('tabella', { c1: a + b, c2: 2 * a + b, c3: 3 * a + b, n }),
      risposta: risultato(n * a + b),
      soluzione: t('tabella.sol', { a, b, c1: a + b, c2: 2 * a + b, n, p: n * a, valore: n * a + b }),
    };
  }),
  generatore('C08-quota-fissa', 845, (casuale) => {
    const [f, p, h] = [intero(casuale, 5, 30), intero(casuale, 3, 12), intero(casuale, 3, 9)];
    return {
      testo: t(scegli(casuale, ['bici', 'taxi'] as const), { f, p, h }),
      risposta: risultato(f + p * h),
      soluzione: t('quota.sol', { f, p, h, tot: p * h, valore: f + p * h }),
    };
  }),
  generatore('C08-al-contrario', 885, (casuale) => {
    const [f, p, h] = [intero(casuale, 5, 30), intero(casuale, 3, 12), intero(casuale, 3, 12)];
    return {
      testo: t('quante', { f, p, tot: f + p * h }),
      risposta: risultato(h),
      soluzione: t('quante.sol', { f, p, tot: f + p * h, resto: p * h, valore: h }),
    };
  }),
  generatore('C08-figure-in-fila', 950, (casuale) => {
    const lati = intero(casuale, 3, 6);
    const n = intero(casuale, 8, 40);
    const d = lati - 1;
    return {
      testo: t('fila', { figure: t(`f.${lati}` as 'f.3'), s1: lati, s2: lati + d, s3: lati + 2 * d, n }),
      risposta: risultato(1 + n * d),
      soluzione: t('fila.sol', { d, n, tot: n * d, valore: 1 + n * d }),
    };
  }),
];
