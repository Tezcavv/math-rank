import testi from '../../../content/it/numeri/B13.json';
import { intero, scegli } from '../../domain/casuale';
import { euro, generatore, risultato, testiEsercizi } from '../aiuti';

const t = testiEsercizi(testi);

export const GENERATORI_B13 = [
  generatore('B13-scrivi', 715, (casuale) => {
    const [e, c] = [intero(casuale, 1, 20), scegli(casuale, [5, 10, 20, 25, 30, 40, 50, 60, 70, 75, 80, 90, 2, 8])];
    const valore = euro((100 * e + c) / 100);
    return {
      testo: t('scrivi', { e, c }),
      risposta: risultato((100 * e + c) / 100),
      soluzione: t('scrivi.sol', { e, c, cent: euro(c / 100), valore }),
    };
  }),
  generatore('B13-spesa', 740, (casuale) => {
    // Prezzi in centesimi, per non sbagliare con la virgola mobile.
    const [a, b] = [10 * intero(casuale, 11, 45), 10 * intero(casuale, 11, 45)];
    return {
      testo: t(scegli(casuale, ['bar', 'mercato'] as const), { a: euro(a / 100), b: euro(b / 100) }),
      risposta: risultato((a + b) / 100),
      soluzione: t('spesa.sol', { a: euro(a / 100), b: euro(b / 100), valore: euro((a + b) / 100) }),
    };
  }),
  generatore('B13-resto', 770, (casuale) => {
    const banconota = scegli(casuale, [5, 10, 20]);
    const p = 10 * intero(casuale, 5 * banconota, 10 * banconota - 3);
    const [e, c] = [Math.floor(p / 100), p % 100];
    const finoA = Math.ceil(p / 100);
    const passaggi = c === 0 ? '' : `${euro(p / 100)} + ${euro((100 - c) / 100)} = ${finoA}$\n\n$`;
    return {
      testo: t('resto', { p: euro(p / 100), banconota }),
      risposta: risultato((100 * banconota - p) / 100),
      soluzione: t('resto.sol', {
        p: euro(p / 100), e, passaggi: `${passaggi}${banconota} - ${euro(p / 100)} = ${euro((100 * banconota - p) / 100)}`,
      }),
    };
  }),
  generatore('B13-due-acquisti', 795, (casuale) => {
    const [a, b] = [10 * intero(casuale, 11, 48), 10 * intero(casuale, 11, 48)];
    const [s, resto] = [a + b, 1000 - a - b];
    return {
      testo: t('dueAcquisti', { a: euro(a / 100), b: euro(b / 100) }),
      risposta: risultato(resto / 100),
      soluzione: t('dueAcquisti.sol', { a: euro(a / 100), b: euro(b / 100), s: euro(s / 100), valore: euro(resto / 100) }),
    };
  }),
];
