import testi from '../../../content/it/algebra/A01.json';
import { intero, scegli } from '../../domain/casuale';
import { generatore, risultato, testiEsercizi } from '../aiuti';

const t = testiEsercizi(testi);
/** Il punto e virgola separa i numeri, perché la virgola è decimale. */
const elenco = (numeri: number[]) => numeri.join(' ;\\; ');

export const GENERATORI_A01 = [
  generatore('A01-somma', 1030, (casuale) => {
    const d = intero(casuale, 2, 15);
    const cala = casuale() < 0.4;
    const a = cala ? intero(casuale, 4 * d + 1, 4 * d + 40) : intero(casuale, 1, 30);
    const passo = cala ? -d : d;
    const [n1, n2, n3, n4] = [0, 1, 2, 3].map((i) => a + i * passo) as [number, number, number, number];
    return {
      testo: t('somma', { lista: elenco([n1, n2, n3, n4]) }),
      risposta: risultato(n4 + passo),
      soluzione: t(cala ? 'sommaCala.sol' : 'somma.sol', {
        a: n1, b: n2, c: n3, d, ultimo: n4, passo: cala ? `- ${d}` : `+ ${d}`, valore: n4 + passo,
      }),
    };
  }),
  generatore('A01-prodotto', 1050, (casuale) => {
    const r = intero(casuale, 2, 5);
    const a = intero(casuale, 1, r === 2 ? 15 : 9);
    const numeri = [a, a * r, a * r * r];
    if (r < 4) numeri.push(a * r ** 3);
    const ultimo = numeri.at(-1)!;
    return {
      testo: t('prodotto', { lista: elenco(numeri) }),
      risposta: risultato(ultimo * r),
      soluzione: t('prodotto.sol', { a, b: a * r, r, ultimo, valore: ultimo * r }),
    };
  }),
  generatore('A01-manca', 1130, (casuale) => {
    const [x, a, b] = [intero(casuale, 2, 15), intero(casuale, 2, 9), intero(casuale, 1, 20)];
    const togli = a * x > b && casuale() < 0.5;
    if (casuale() < 0.6) {
      const totale = togli ? a * x - b : a * x + b;
      return {
        testo: t('manca', { e: `x \\cdot ${a} ${togli ? '-' : '+'} ${b} = ${totale}` }),
        risposta: risultato(x, { incognita: 'x' }),
        soluzione: t('manca.sol', {
          ultima: t(togli ? 'togliere' : 'aggiungere', { n: b }), passo1: `${totale} ${togli ? '+' : '-'} ${b}`, m: a * x,
          prima: t('moltiplicare', { n: a }), passo2: `${a * x} : ${a}`, valore: x,
        }),
      };
    }
    const totale = (x + b) * a;
    return {
      testo: t('manca', { e: `(x + ${b}) \\cdot ${a} = ${totale}` }),
      risposta: risultato(x, { incognita: 'x' }),
      soluzione: t('manca.sol', {
        ultima: t('moltiplicare', { n: a }), passo1: `${totale} : ${a}`, m: x + b,
        prima: t('aggiungere', { n: b }), passo2: `${x + b} - ${b}`, valore: x,
      }),
    };
  }),
  generatore('A01-crescente', 1180, (casuale) => {
    const [a, d1, k] = [intero(casuale, 1, 12), intero(casuale, 1, 8), intero(casuale, 1, 4)];
    const [d2, d3, d4] = [d1 + k, d1 + 2 * k, d1 + 3 * k];
    const ultimo = a + d1 + d2 + d3;
    return {
      testo: t('crescente', { lista: elenco([a, a + d1, a + d1 + d2, ultimo]) }),
      risposta: risultato(ultimo + d4),
      soluzione: t('crescente.sol', { d1, d2, d3, d4, k, ultimo, valore: ultimo + d4 }),
    };
  }),
  generatore('A01-ennesimo', 1250, (casuale) => {
    const [a, d] = [intero(casuale, 1, 15), intero(casuale, 2, 9)];
    const n = scegli(casuale, [10, 15, 20, 25, 30, 50]);
    const valore = a + (n - 1) * d;
    return {
      testo: t('ennesimo', { lista: elenco([a, a + d, a + 2 * d]), n }),
      risposta: risultato(valore),
      soluzione: t('ennesimo.sol', { a, d, n, p: n - 1, pd: (n - 1) * d, valore }),
    };
  }),
  generatore('A01-posizione', 1350, (casuale) => {
    const [a, d, n] = [intero(casuale, 1, 15), intero(casuale, 3, 9), intero(casuale, 12, 60)];
    const v = a + (n - 1) * d;
    return {
      testo: t('posizione', { lista: elenco([a, a + d, a + 2 * d]), v }),
      risposta: risultato(n),
      soluzione: t('posizione.sol', { a, d, v, distanza: v - a, passi: n - 1, valore: n }),
    };
  }),
  generatore('A01-due-termini', 1450, (casuale) => {
    // Si conoscono solo il numero in posizione p e quello in posizione q.
    const [a, d, p] = [intero(casuale, 1, 20), intero(casuale, 2, 9), intero(casuale, 3, 6)];
    const q = p + intero(casuale, 3, 7);
    const n = scegli(casuale, [20, 25, 30, 40, 50]);
    const [vp, vq] = [a + (p - 1) * d, a + (q - 1) * d];
    return {
      testo: t('dueTermini', { p, q, n, vp, vq }),
      risposta: risultato(a + (n - 1) * d),
      soluzione: t('dueTermini.sol', {
        p, q, n, vp, vq, passi: q - p, salto: vq - vp, d, altri: n - q, valore: a + (n - 1) * d,
      }),
    };
  }),
];
