import testi from '../../../content/it/numeri/B15.json';
import { intero, scegli } from '../../domain/casuale';
import { generatore, num, risultato, testiEsercizi } from '../aiuti';

const t = testiEsercizi(testi);

export const GENERATORI_B15 = [
  generatore('B15-moltiplica', 820, (casuale) => {
    const [a, d, u] = [intero(casuale, 12, 68), 10 * intero(casuale, 1, 4), intero(casuale, 2, 9)];
    const b = d + u;
    return {
      testo: t('calcola', { e: `${a} \\cdot ${b}` }),
      risposta: risultato(a * b),
      soluzione: t('moltiplica.sol', {
        b, d, u, passaggi: `${a} \\cdot ${b} = ${a} \\cdot ${d} + ${a} \\cdot ${u} = ${a * d} + ${a * u} = ${a * b}`,
      }),
    };
  }),
  generatore('B15-dividi', 855, (casuale) => {
    const [b, d, u] = [intero(casuale, 11, 29), 10 * intero(casuale, 1, 3), intero(casuale, 1, 9)];
    const n = b * (d + u);
    return {
      testo: t('calcola', { e: `${n} : ${b}` }),
      risposta: risultato(d + u),
      soluzione: t('dividi.sol', { n, b, d, u, p: b * d, r: b * u, valore: d + u }),
    };
  }),
  generatore('B15-posti', 880, (casuale) => {
    const [a, b] = [intero(casuale, 12, 28), intero(casuale, 14, 36)];
    const c = intero(casuale, 15, 95);
    return {
      testo: t(scegli(casuale, ['cinema', 'magazzino'] as const), { a, b, c }),
      risposta: risultato(a * b - c),
      soluzione: t('posti.sol', { a, b, c, tot: a * b, valore: a * b - c }),
    };
  }),
  generatore('B15-al-contrario', 895, (casuale) => {
    const [b, q] = [intero(casuale, 11, 25), intero(casuale, 11, 32)];
    const r = intero(casuale, 1, b - 1);
    return {
      testo: t('contrario', { b, q, r }),
      risposta: risultato(b * q + r),
      soluzione: t('contrario.sol', { b, q, r, p: b * q, valore: b * q + r }),
    };
  }),
  generatore('B15-confronto-prezzi', 950, (casuale) => {
    const [a, pa] = [intero(casuale, 11, 18), intero(casuale, 12, 19)];
    const [b, pb] = [intero(casuale, 19, 28), pa - intero(casuale, 2, 5)];
    return {
      testo: t('offerta', { a, b, ta: a * pa, tb: b * pb }),
      risposta: risultato(pa - pb),
      soluzione: t('offerta.sol', { a, b, ta: a * pa, tb: num(b * pb), pa, pb, valore: pa - pb }),
    };
  }),
];
