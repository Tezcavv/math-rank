import testi from '../../../content/it/numeri/B03.json';
import { intero, scegli } from '../../domain/casuale';
import { generatore, risultato, testiEsercizi } from '../aiuti';

const t = testiEsercizi(testi);

export const GENERATORI_B03 = [
  generatore('B03-base', 520, (casuale) => {
    const a = intero(casuale, 3, 10);
    const b = intero(casuale, 1, a - 1);
    return { testo: t('calcola', { e: `${a} - ${b}` }), risposta: risultato(a - b), soluzione: t('base.sol', { a, b, valore: a - b }) };
  }),
  generatore('B03-oltre-dieci', 560, (casuale) => {
    const a = intero(casuale, 11, 17);
    const u = a - 10;
    const b = intero(casuale, u + 1, 9);
    return {
      testo: t('calcola', { e: `${a} - ${b}` }),
      risposta: risultato(a - b),
      soluzione: t('dieci.sol', { b, u, passaggi: `${a} - ${b} = ${a} - ${u} - ${b - u} = 10 - ${b - u} = ${a - b}` }),
    };
  }),
  generatore('B03-differenza', 590, (casuale) => {
    const a = intero(casuale, 8, 20);
    const b = intero(casuale, 2, a - 2);
    return {
      testo: t(scegli(casuale, ['libri', 'nastri'] as const), { a, b }),
      risposta: risultato(a - b),
      soluzione: t('differenza.sol', { a, b, valore: a - b }),
    };
  }),
];
