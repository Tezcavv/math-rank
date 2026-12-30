import testi from '../../../content/it/dati/D08.json';
import { intero, mescola } from '../../domain/casuale';
import { daA, generatore, risultato, testiEsercizi } from '../aiuti';

const t = testiEsercizi(testi);

export const GENERATORI_D08 = [
  generatore('D08-colore-piu-probabile', 710, (casuale) => {
    const quanti = mescola(casuale, daA(1, 9)).slice(0, 3) as [number, number, number];
    const colori = t('colori').split(';');
    const corretta = quanti.indexOf(Math.max(...quanti));
    return {
      testo: t('colore', { a: quanti[0], b: quanti[1], c: quanti[2] }),
      risposta: { modo: 'scelta', opzioni: colori, corretta },
      soluzione: t('colore.sol', { massimo: quanti[corretta]!, colore: colori[corretta]! }),
    };
  }, false),
  generatore('D08-stessa-probabilita', 725, (casuale) => {
    const a = intero(casuale, 2, 12);
    const b = a + intero(casuale, 2, 12);
    return {
      testo: t('pari', { a, b }),
      risposta: risultato(b - a),
      soluzione: t('pari.sol', { a, b, valore: b - a }),
    };
  }),
  generatore('D08-diventare-piu-probabile', 755, (casuale) => {
    const b = intero(casuale, 2, 12);
    const a = b + intero(casuale, 2, 12);
    return {
      testo: t('supera', { a, b }),
      risposta: risultato(a - b + 1),
      soluzione: t('supera.sol', { a, b, d: a - b, valore: a - b + 1 }),
    };
  }),
  generatore('D08-due-sacchetti', 785, (casuale) => {
    const [a, b, k] = [intero(casuale, 1, 5), intero(casuale, 2, 7), intero(casuale, 2, 5)];
    return {
      testo: t(a === 1 ? 'sacchettiUna' : 'sacchetti', { a, b, ka: k * a }),
      risposta: risultato(k * b),
      soluzione: t('sacchetti.sol', { a, ka: k * a, k, b, valore: k * b }),
    };
  }),
  generatore('D08-contro-tutti-gli-altri', 830, (casuale) => {
    const [b, c] = [intero(casuale, 3, 12), intero(casuale, 3, 12)];
    const a = intero(casuale, 2, b + c - 2);
    return {
      testo: t('altri', { a, b, c }),
      risposta: risultato(b + c - a),
      soluzione: t('altri.sol', { a, b, c, p: b + c, valore: b + c - a }),
    };
  }),
];
