import testi from '../../../content/it/numeri/B07.json';
import { intero, scegli } from '../../domain/casuale';
import { generatore, risultato, testiEsercizi } from '../aiuti';

const t = testiEsercizi(testi);

export const GENERATORI_B07 = [
  generatore('B07-senza-riporto', 610, (casuale) => {
    const [d1, u1] = [intero(casuale, 2, 7), intero(casuale, 2, 7)];
    const [d2, u2] = [intero(casuale, 1, 9 - d1), intero(casuale, 1, 9 - u1)];
    const [a, b] = [10 * d1 + u1, 10 * d2 + u2];
    if (casuale() < 0.5) return somma(a, b);
    return differenza(a + b, b);
  }),
  generatore('B07-riporto', 640, (casuale) => {
    const [u1, d1] = [intero(casuale, 3, 9), intero(casuale, 1, 6)];
    const [u2, d2] = [intero(casuale, 11 - u1, 9), intero(casuale, 1, 8 - d1)];
    return somma(10 * d1 + u1, 10 * d2 + u2);
  }),
  generatore('B07-prestito', 660, (casuale) => {
    const [d1, u1] = [intero(casuale, 3, 9), intero(casuale, 0, 7)];
    const [d2, u2] = [intero(casuale, 1, d1 - 2), intero(casuale, u1 + 1, 9)];
    return differenza(10 * d1 + u1, 10 * d2 + u2);
  }),
  generatore('B07-problema', 690, (casuale) => {
    const [a, b, resto] = [intero(casuale, 12, 39), intero(casuale, 12, 39), intero(casuale, 3, 22)];
    const n = a + b + resto;
    return {
      testo: t(scegli(casuale, ['libro', 'posti'] as const), { n, a, b }),
      risposta: risultato(resto),
      soluzione: t('problema.sol', { n, a, b, somma: a + b, valore: resto }),
    };
  }),
];

function somma(a: number, b: number) {
  const [d, u] = [b - (b % 10), b % 10];
  return {
    testo: t('calcola', { e: `${a} + ${b}` }),
    risposta: risultato(a + b),
    soluzione: t('somma.sol', { b, d, u, passaggi: `${a} + ${b} = ${a} + ${d} + ${u} = ${a + d} + ${u} = ${a + b}` }),
  };
}

function differenza(a: number, b: number) {
  const [d, u] = [b - (b % 10), b % 10];
  return {
    testo: t('calcola', { e: `${a} - ${b}` }),
    risposta: risultato(a - b),
    soluzione: t('differenza.sol', { b, d, u, passaggi: `${a} - ${b} = ${a} - ${d} - ${u} = ${a - d} - ${u} = ${a - b}` }),
  };
}
