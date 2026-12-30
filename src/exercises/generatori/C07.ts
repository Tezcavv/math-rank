import testi from '../../../content/it/algebra/C07.json';
import { intero, scegli } from '../../domain/casuale';
import { generatore, risultato, testiEsercizi } from '../aiuti';

const t = testiEsercizi(testi);

export const GENERATORI_C07 = [
  generatore('C07-somma-comoda', 715, (casuale) => {
    const a = intero(casuale, 11, 88);
    const tondo = 100;
    const b = intero(casuale, 12, 89);
    return {
      testo: t('calcola', { e: `${a} + ${b} + ${tondo - a}` }),
      risposta: risultato(tondo + b),
      soluzione: t('somma.sol', { a, c: tondo - a, passaggi: `${a} + ${tondo - a} + ${b} = ${tondo} + ${b} = ${tondo + b}` }),
    };
  }),
  generatore('C07-raccogli', 745, (casuale) => {
    const [a, b] = [intero(casuale, 3, 19), intero(casuale, 2, 8)];
    const e = `${a} \\cdot ${b} + ${a} \\cdot ${10 - b}`;
    return {
      testo: t('calcola', { e }),
      risposta: risultato(10 * a),
      soluzione: t('raccogli.sol', { a, b, c: 10 - b, passaggi: `${a} \\cdot (${b} + ${10 - b}) = ${a} \\cdot 10 = ${10 * a}` }),
    };
  }),
  generatore('C07-prodotto-comodo', 765, (casuale) => {
    const [p, q] = scegli(casuale, [[5, 2], [2, 5], [25, 4], [4, 25], [50, 2], [20, 5]] as const);
    const n = intero(casuale, 3, 29);
    return {
      testo: t('calcola', { e: `${p} \\cdot ${n} \\cdot ${q}` }),
      risposta: risultato(p * q * n),
      soluzione: t('prodotto.sol', { p, q, passaggi: `${p} \\cdot ${q} \\cdot ${n} = ${p * q} \\cdot ${n} = ${p * q * n}` }),
    };
  }),
  generatore('C07-manca', 790, (casuale) => {
    const [a, d, u] = [intero(casuale, 3, 9), 10 * intero(casuale, 1, 5), intero(casuale, 2, 9)];
    return {
      testo: t('manca', { e: `${a} \\cdot ${d + u} = ${a * d} + x` }),
      risposta: risultato(a * u, { incognita: 'x' }),
      soluzione: t('manca.sol', { a, n: d + u, d, u, p: a * d, valore: a * u }),
    };
  }),
  generatore('C07-quasi-tondo', 850, (casuale) => {
    const [a, d] = [intero(casuale, 3, 15), scegli(casuale, [20, 30, 50, 100])];
    const e = `${a} \\cdot ${d - 1}`;
    return {
      testo: t('calcola', { e }),
      risposta: risultato(a * (d - 1)),
      soluzione: t('quasi.sol', { a, d, n: d - 1, passaggi: `${e} = ${a} \\cdot ${d} - ${a} = ${a * d} - ${a} = ${a * (d - 1)}` }),
    };
  }),
];
