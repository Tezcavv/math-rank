import testi from '../../../content/it/algebra/C11.json';
import { intero, mescola, scegli } from '../../domain/casuale';
import { daA, generatore, risultato, testiEsercizi } from '../aiuti';

const t = testiEsercizi(testi);

export const GENERATORI_C11 = [
  generatore('C11-multiplo', 920, (casuale) => {
    const [persone, k, uno] = [intero(casuale, 2, 6), intero(casuale, 2, 5), 10 * intero(casuale, 3, 12)];
    const q = persone * uno;
    return {
      testo: t(scegli(casuale, ['riso', 'farina'] as const), { persone, q, molte: persone * k }),
      risposta: risultato(q * k),
      soluzione: t('multiplo.sol', { persone, molte: persone * k, k, q, valore: q * k }),
    };
  }),
  generatore('C11-passa-da-uno', 945, (casuale) => {
    const [a, b] = mescola(casuale, daA(3, 9)).slice(0, 2) as [number, number];
    const uno = intero(casuale, 2, 15);
    return {
      testo: t(scegli(casuale, ['penne', 'biglietti'] as const), { a, b, tot: a * uno }),
      risposta: risultato(b * uno),
      soluzione: t('uno.sol', { a, b, tot: a * uno, uno, valore: b * uno }),
    };
  }),
  generatore('C11-velocita', 970, (casuale) => {
    const [a, b] = mescola(casuale, daA(2, 7)).slice(0, 2) as [number, number];
    const v = 5 * intero(casuale, 9, 22);
    return {
      testo: t('treno', { a, b, d: a * v }),
      risposta: risultato(b * v),
      soluzione: t('treno.sol', { a, b, d: a * v, v, valore: b * v }),
    };
  }),
  generatore('C11-al-contrario', 990, (casuale) => {
    const [a, b] = mescola(casuale, daA(2, 12)).slice(0, 2) as [number, number];
    const uno = 5 * intero(casuale, 5, 24);
    return {
      testo: t('quante', { a, q: a * uno, r: b * uno }),
      risposta: risultato(b),
      soluzione: t('quante.sol', { a, q: a * uno, r: b * uno, uno, valore: b }),
    };
  }),
];
