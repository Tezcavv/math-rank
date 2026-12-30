import testi from '../../../content/it/numeri/B11.json';
import { intero, scegli } from '../../domain/casuale';
import { generatore, risultato, testiEsercizi } from '../aiuti';

const t = testiEsercizi(testi);

export const GENERATORI_B11 = [
  generatore('B11-moltiplica', 720, (casuale) => {
    const [d, u, b] = [10 * intero(casuale, 1, 9), intero(casuale, 2, 9), intero(casuale, 3, 9)];
    const a = d + u;
    return {
      testo: t('calcola', { e: `${a} \\cdot ${b}` }),
      risposta: risultato(a * b),
      soluzione: t('moltiplica.sol', {
        a, d, u, passaggi: `${a} \\cdot ${b} = ${d} \\cdot ${b} + ${u} \\cdot ${b} = ${d * b} + ${u * b} = ${a * b}`,
      }),
    };
  }),
  generatore('B11-dividi', 745, (casuale) => {
    const [a, d, u] = [intero(casuale, 3, 9), 10 * intero(casuale, 1, 4), intero(casuale, 1, 9)];
    const n = a * (d + u);
    return {
      testo: t('calcola', { e: `${n} : ${a}` }),
      risposta: risultato(d + u),
      soluzione: t('dividi.sol', {
        n, p: a * d, r: a * u, passaggi: `${n} : ${a} = ${a * d} : ${a} + ${a * u} : ${a} = ${d} + ${u} = ${d + u}`,
      }),
    };
  }),
  generatore('B11-resto', 765, (casuale) => {
    const [a, q] = [intero(casuale, 3, 9), intero(casuale, 3, 9)];
    const r = intero(casuale, 1, a - 1);
    return {
      testo: t('resto', { n: a * q + r, a }),
      risposta: risultato(r),
      soluzione: t('resto.sol', { n: a * q + r, a, q, p: a * q, r }),
    };
  }),
  generatore('B11-confezioni', 790, (casuale) => {
    const [a, q] = [intero(casuale, 4, 9), intero(casuale, 4, 12)];
    const r = intero(casuale, 1, a - 1);
    return {
      testo: t(scegli(casuale, ['confezioni', 'viaggi'] as const), { n: a * q + r, a }),
      risposta: risultato(q + 1),
      soluzione: t('confezioni.sol', { n: a * q + r, a, q, p: a * q, r, valore: q + 1 }),
    };
  }),
];
