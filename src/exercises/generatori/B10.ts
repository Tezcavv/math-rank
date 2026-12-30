import testi from '../../../content/it/numeri/B10.json';
import { intero, scegli } from '../../domain/casuale';
import { generatore, risultato, testiEsercizi } from '../aiuti';

const t = testiEsercizi(testi);

/** 347 diventa 300, 40 e 7. */
const pezzi = (n: number) => [n - (n % 100), (n % 100) - (n % 10), n % 10] as const;

export const GENERATORI_B10 = [
  generatore('B10-componi', 710, (casuale) => {
    const [c, d, u] = [intero(casuale, 1, 9), intero(casuale, 0, 9), intero(casuale, 1, 9)];
    const valore = 100 * c + 10 * d + u;
    if (d === 0) return { testo: t('senzaDecine', { c, u }), risposta: risultato(valore), soluzione: t('senzaDecine.sol', { cc: 100 * c, u, valore }) };
    return { testo: t('componi', { c, d, u }), risposta: risultato(valore), soluzione: t('componi.sol', { cc: 100 * c, dd: 10 * d, u, valore }) };
  }),
  generatore('B10-somma', 735, (casuale) => {
    const [a, b] = [intero(casuale, 125, 589), intero(casuale, 115, 399)];
    const [c, d, u] = pezzi(b);
    return {
      testo: t('calcola', { e: `${a} + ${b}` }),
      risposta: risultato(a + b),
      soluzione: t('somma.sol', { b, passaggi: `${a} + ${c} = ${a + c}$\n\n$${a + c} + ${d} = ${a + c + d}$\n\n$${a + c + d} + ${u} = ${a + b}` }),
    };
  }),
  generatore('B10-differenza', 765, (casuale) => {
    // Con uno zero o una cifra piccola in alto serve quasi sempre il prestito.
    const a = 100 * intero(casuale, 4, 9) + scegli(casuale, [0, 1, 2, 3, 10, 14, 20, 32]);
    const b = intero(casuale, 115, 389);
    const [c, d, u] = pezzi(b);
    return {
      testo: t('calcola', { e: `${a} - ${b}` }),
      risposta: risultato(a - b),
      soluzione: t('differenza.sol', { b, passaggi: `${a} - ${c} = ${a - c}$\n\n$${a - c} - ${d} = ${a - c - d}$\n\n$${a - c - d} - ${u} = ${a - b}` }),
    };
  }),
  generatore('B10-problema', 790, (casuale) => {
    const [a, b, resto] = [intero(casuale, 110, 380), intero(casuale, 105, 290), intero(casuale, 30, 290)];
    const n = a + b + resto;
    return {
      testo: t(scegli(casuale, ['teatro', 'viaggio'] as const), { n, a, b }),
      risposta: risultato(resto),
      soluzione: t('problema.sol', { n, a, b, somma: a + b, valore: resto }),
    };
  }),
];
