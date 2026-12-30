import testi from '../../../content/it/dati/D10.json';
import { intero, mescola, scegli } from '../../domain/casuale';
import { daA, generatore, risultato, testiEsercizi } from '../aiuti';

const t = testiEsercizi(testi);

export const GENERATORI_D10 = [
  generatore('D10-due-scelte', 810, (casuale) => {
    const [a, b] = [intero(casuale, 2, 8), intero(casuale, 2, 8)];
    return {
      testo: t(scegli(casuale, ['vestiti', 'gelati'] as const), { a, b }),
      risposta: risultato(a * b),
      soluzione: t('due.sol', { a, b, valore: a * b }),
    };
  }),
  generatore('D10-tre-scelte', 845, (casuale) => {
    const [a, b, c] = [intero(casuale, 2, 5), intero(casuale, 2, 6), intero(casuale, 2, 4)];
    return {
      testo: t('menu', { a, b, c }),
      risposta: risultato(a * b * c),
      soluzione: t('menu.sol', { a, b, c, p: a * b, valore: a * b * c }),
    };
  }),
  generatore('D10-numeri-di-due-cifre', 870, (casuale) => {
    const n = intero(casuale, 3, 6);
    const cifre = mescola(casuale, daA(1, 9)).slice(0, n).toSorted((a, b) => a - b);
    return {
      testo: t('cifre', { cifre: `${cifre.slice(0, -1).join('$, $')}$ e $${cifre.at(-1)!}` }),
      risposta: risultato(n * (n - 1)),
      soluzione: t('cifre.sol', { n, meno: n - 1, valore: n * (n - 1) }),
    };
  }),
  generatore('D10-incontri', 890, (casuale) => {
    const n = intero(casuale, 4, 12);
    return {
      testo: t(scegli(casuale, ['mani', 'partite', 'messaggi', 'fili'] as const), { n }),
      risposta: risultato((n * (n - 1)) / 2),
      soluzione: t('incontri.sol', { n, meno: n - 1, p: n * (n - 1), valore: (n * (n - 1)) / 2 }),
    };
  }),
  generatore('D10-con-un-divieto', 930, (casuale) => {
    const [a, b] = [intero(casuale, 3, 8), intero(casuale, 4, 9)];
    const k = intero(casuale, 2, b - 2);
    return {
      testo: t('divieto', { a, b, k }),
      risposta: risultato(a * b - k),
      soluzione: t('divieto.sol', { a, b, k, p: a * b, valore: a * b - k }),
    };
  }),
];
