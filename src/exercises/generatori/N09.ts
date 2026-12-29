import testi from '../../../content/it/numeri/N09.json';
import { intero, scegli } from '../../domain/casuale';
import { daA, euro, generatore, num, risultato, testiEsercizi } from '../aiuti';

const t = testiEsercizi(testi);

export const GENERATORI_N09 = [
  generatore('N09-calcola', 1110, (casuale) => {
    const p = scegli(casuale, [5, 10, 15, 20, 25, 30, 35, 40, 60, 70, 75, 80, 90]);
    const n = intero(casuale, 2, 40) * 20;
    const valore = (n * p) / 100;
    return {
      testo: t('calcola', { p, n }),
      risposta: risultato(valore),
      soluzione: t('calcola.sol', { p, n, valore: num(valore) }),
    };
  }),
  generatore('N09-quanto', 1220, (casuale) => {
    const b = scegli(casuale, [20, 25, 40, 50, 80, 125]);
    const a = scegli(casuale, daA(Math.ceil(b / 5), b - 1).filter((n) => (n * 1000) % b === 0));
    const valore = (a / b) * 100;
    return {
      testo: t(b > 50 || casuale() < 0.5 ? 'tiri' : 'compito', { a, b }),
      risposta: risultato(valore, { percentuale: true }),
      soluzione: t('quanto.sol', { a, b, valore: num(valore) }),
    };
  }),
  generatore('N09-sconto', 1280, (casuale) => {
    const p = scegli(casuale, [5, 10, 15, 20, 25, 30, 35, 40, 60]);
    const n = intero(casuale, 3, 30) * 5;
    const q = (n * p) / 100;
    const caso = casuale() < 0.6 ? 'sconto' : 'aumento';
    const valore = caso === 'sconto' ? n - q : n + q;
    return {
      testo: t(caso, { n, p }),
      risposta: risultato(valore),
      soluzione: t(`${caso}.sol`, { n, p, q: euro(q), valore: euro(valore) }),
    };
  }),
  generatore('N09-iniziale', 1380, (casuale) => {
    const p = scegli(casuale, [10, 15, 20, 25, 30, 35, 40]);
    const valore = intero(casuale, 2, 12) * 20;
    const sconto = casuale() < 0.6;
    const resto = sconto ? 100 - p : 100 + p;
    const f = num((valore * resto) / 100);
    return {
      testo: t(sconto ? 'prezzoIniziale' : 'prezzoRincarato', { p, f }),
      risposta: risultato(valore),
      soluzione: t('iniziale.sol', { p, resto, f, valore, segno: sconto ? '-' : '+' }),
    };
  }),
];
