import testi from '../../../content/it/algebra/C06.json';
import { intero } from '../../domain/casuale';
import { generatore, risultato, testiEsercizi } from '../aiuti';

const t = testiEsercizi(testi);

export const GENERATORI_C06 = [
  generatore('C06-avanti', 710, (casuale) => {
    const [n, a, b] = [intero(casuale, 3, 12), intero(casuale, 2, 9), intero(casuale, 2, 20)];
    return {
      testo: t('avanti', { n, a, b }),
      risposta: risultato(n * a + b),
      soluzione: t('avanti.sol', { n, a, b, p: n * a, valore: n * a + b }),
    };
  }),
  generatore('C06-indietro', 735, (casuale) => {
    const [n, a] = [intero(casuale, 3, 12), intero(casuale, 2, 9)];
    if (casuale() < 0.5) {
      return { testo: t('erano', { a, esce: n * a }), risposta: risultato(n), soluzione: t('erano.sol', { a, esce: n * a, valore: n }) };
    }
    return { testo: t('divide', { a, esce: n }), risposta: risultato(n * a), soluzione: t('divide.sol', { a, esce: n, valore: n * a }) };
  }),
  generatore('C06-due-indietro', 780, (casuale) => {
    const [n, a, b] = [intero(casuale, 3, 12), intero(casuale, 2, 9), intero(casuale, 2, 20)];
    return {
      testo: t('due', { a, b, esce: n * a + b }),
      risposta: risultato(n),
      soluzione: t('due.sol', { a, b, esce: n * a + b, p: n * a, valore: n }),
    };
  }),
  generatore('C06-scopri-la-regola', 830, (casuale) => {
    const [a, b] = [intero(casuale, 2, 9), intero(casuale, 1, 9)];
    const n = intero(casuale, 6, 12);
    return {
      testo: t('regola', { e1: a + b, e2: 2 * a + b, e3: 3 * a + b, n }),
      risposta: risultato(n * a + b),
      soluzione: t('regola.sol', { a, b, e1: a + b, e2: 2 * a + b, n, p: n * a, valore: n * a + b }),
    };
  }),
];
