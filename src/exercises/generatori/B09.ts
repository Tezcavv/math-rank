import testi from '../../../content/it/numeri/B09.json';
import { intero, scegli } from '../../domain/casuale';
import { generatore, risultato, testiEsercizi } from '../aiuti';

const t = testiEsercizi(testi);

export const GENERATORI_B09 = [
  generatore('B09-dividi', 620, (casuale) => {
    const [a, q] = [intero(casuale, 2, 9), intero(casuale, 2, 9)];
    return {
      testo: t('calcola', { e: `${a * q} : ${a}` }),
      risposta: risultato(q),
      soluzione: t('dividi.sol', { p: a * q, a, q }),
    };
  }),
  generatore('B09-doppio-meta', 640, (casuale) => {
    const n = intero(casuale, 6, 40);
    if (casuale() < 0.5) return { testo: t('doppio', { n }), risposta: risultato(2 * n), soluzione: t('doppio.sol', { n, valore: 2 * n }) };
    return { testo: t('meta', { n: 2 * n }), risposta: risultato(n), soluzione: t('meta.sol', { n: 2 * n, valore: n }) };
  }),
  generatore('B09-problema', 670, (casuale) => {
    const [a, q] = [intero(casuale, 3, 9), intero(casuale, 3, 9)];
    return {
      testo: t(scegli(casuale, ['conto', 'squadre', 'mensole'] as const), { p: a * q, a }),
      risposta: risultato(q),
      soluzione: t('problema.sol', { p: a * q, a, q }),
    };
  }),
  generatore('B09-al-contrario', 690, (casuale) => {
    const [a, q] = [intero(casuale, 2, 9), intero(casuale, 2, 9)];
    if (casuale() < 0.5) {
      return {
        testo: t('manca', { e: `x \\cdot ${a} = ${a * q}` }),
        risposta: risultato(q, { incognita: 'x' }),
        soluzione: t('fattore.sol', { a, p: a * q, q }),
      };
    }
    return {
      testo: t('manca', { e: `x : ${a} = ${q}` }),
      risposta: risultato(a * q, { incognita: 'x' }),
      soluzione: t('dividendo.sol', { a, p: a * q, q }),
    };
  }),
];
