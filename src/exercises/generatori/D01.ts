import testi from '../../../content/it/dati/D01.json';
import { intero, scegli } from '../../domain/casuale';
import { generatore, risultato, testiEsercizi } from '../aiuti';

const t = testiEsercizi(testi);

export const GENERATORI_D01 = [
  generatore('D01-non-sono', 525, (casuale) => {
    const [a, b, c] = [intero(casuale, 2, 7), intero(casuale, 2, 7), intero(casuale, 2, 6)];
    return {
      testo: t('non', { a, b, c }),
      risposta: risultato(b + c),
      soluzione: t('non.sol', { b, c, valore: b + c }),
    };
  }),
  generatore('D01-il-resto', 560, (casuale) => {
    const [a, b, c] = [intero(casuale, 2, 7), intero(casuale, 2, 6), intero(casuale, 2, 6)];
    return {
      testo: t(scegli(casuale, ['restoFrutta', 'restoCarte'] as const), { n: a + b + c, a, b }),
      risposta: risultato(c),
      soluzione: t('resto.sol', { n: a + b + c, a, b, p: a + b, valore: c }),
    };
  }),
  generatore('D01-due-criteri', 590, (casuale) => {
    const [a, b] = [intero(casuale, 3, 9), intero(casuale, 3, 9)];
    const c = intero(casuale, 2, a + b - 2);
    return {
      testo: t('criteri', { a, b, c }),
      risposta: risultato(a + b - c),
      soluzione: t('criteri.sol', { a, b, c, n: a + b, valore: a + b - c }),
    };
  }),
  generatore('D01-confronta', 650, (casuale) => {
    const [b, c] = [intero(casuale, 4, 9), intero(casuale, 4, 9)];
    const a = intero(casuale, 3, b + c - 2);
    return {
      testo: t('confronta', { a, b, c }),
      risposta: risultato(b + c - a),
      soluzione: t('confronta.sol', { a, b, c, p: b + c, valore: b + c - a }),
    };
  }),
];
