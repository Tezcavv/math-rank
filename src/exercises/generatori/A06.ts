import testi from '../../../content/it/algebra/A06.json';
import { intero, scegli } from '../../domain/casuale';
import { generatore, mcmInteri, risultato, testiEsercizi } from '../aiuti';
import { termineX } from '../latex';

const t = testiEsercizi(testi);

export const GENERATORI_A06 = [
  generatore('A06-numero', 1130, (casuale) => {
    const [a, volte] = scegli(casuale, [[2, 'doppio'], [3, 'triplo'], [4, 'quadruplo']] as const);
    const x = intero(casuale, 4, 40);
    const b = intero(casuale, 2, 25);
    const piu = a * x <= b || casuale() < 0.5;
    const c = piu ? a * x + b : a * x - b;
    return {
      testo: t(piu ? 'numero.piu' : 'numero.meno', { volte: t(volte), b, c }),
      risposta: risultato(x, { incognita: 'x' }),
      soluzione: t('numero.sol', { a, b, m: a * x, valore: x, eq: `${a}x ${piu ? '+' : '-'} ${b} = ${c}` }),
    };
  }),
  generatore('A06-consecutivi', 1180, (casuale) => {
    const x = intero(casuale, 5, 90);
    const s = 3 * x + 3;
    return {
      testo: t('consecutivi', { s }),
      risposta: risultato(x + 2),
      soluzione: t('consecutivi.sol', { s, m: 3 * x, x, valore: x + 2 }),
    };
  }),
  generatore('A06-rettangolo', 1250, (casuale) => {
    const [x, d] = [intero(casuale, 3, 15), intero(casuale, 2, 12)];
    const p = 4 * x + 2 * d;
    return {
      testo: t('rettangolo', { p, d }),
      risposta: risultato(x * (x + d)),
      soluzione: t('rettangolo.sol', { p, d, dd: 2 * d, m: 4 * x, x, b: x + d, valore: x * (x + d) }),
    };
  }),
  generatore('A06-eta', 1350, (casuale) => {
    // p + x = k(f + x): si sceglie l'età futura della figlia e si torna indietro.
    const k = scegli(casuale, [2, 3]);
    const x = intero(casuale, 2, 9);
    const futura = intero(casuale, k === 2 ? 23 : 12, k === 2 ? 30 : 18);
    const f = futura - x;
    const p = k * futura - x;
    return {
      testo: t('eta', { p, f, k }),
      risposta: risultato(x, { incognita: 'x' }),
      soluzione: t('eta.sol', { p, f, k, kf: k * f, d: `${p} - ${k * f}`, c: termineX(k - 1), valore: x }),
    };
  }),
  generatore('A06-biglietti', 1430, (casuale) => {
    const r = intero(casuale, 4, 7);
    const a = r + intero(casuale, 2, 5);
    const n = intero(casuale, 30, 120);
    const x = intero(casuale, 8, n - 8);
    const tot = a * x + r * (n - x);
    return {
      testo: t('biglietti', { a, r, n, tot }),
      risposta: risultato(x, { incognita: 'x' }),
      soluzione: t('biglietti.sol', { a, r, n, tot, rn: r * n, d: termineX(a - r), m: tot - r * n, valore: x }),
    };
  }),
  generatore('A06-avanzo', 1440, (casuale) => {
    // a·x + avanzo = b·x - mancanti
    const [x, a, salto] = [intero(casuale, 6, 25), intero(casuale, 2, 6), intero(casuale, 1, 3)];
    const b = a + salto;
    const avanzo = intero(casuale, 1, salto * x - 1);
    const mancanti = salto * x - avanzo;
    return {
      testo: t('avanzo', { a, b, avanzo, mancanti }),
      risposta: risultato(a * x + avanzo),
      soluzione: t('avanzo.sol', { a, b, avanzo, mancanti, d: termineX(salto), m: salto * x, x, valore: a * x + avanzo }),
    };
  }),
  generatore('A06-parti', 1470, (casuale) => {
    const [m, n] = scegli(casuale, [[3, 4], [2, 5], [3, 5], [4, 6], [2, 6], [4, 5], [3, 6], [5, 6]] as const);
    const mcm = mcmInteri(m, n);
    const k = intero(casuale, 2, 12);
    const x = mcm * k;
    const [f, g] = [mcm / m, mcm / n];
    const r = x - f * k - g * k;
    return {
      testo: t('parti', { m: t(`parte.${m}`), n: t(`parte.${n}`), r }),
      risposta: risultato(x, { incognita: 'x' }),
      soluzione: t('parti.sol', {
        eq: `\\frac{x}{${m}} + \\frac{x}{${n}} + ${r} = x`, mcm, senza: `${termineX(f)} + ${termineX(g)} + ${mcm * r} = ${mcm}x`,
        fine: `${mcm * r} = ${termineX(mcm - f - g)}`, valore: x,
      }),
    };
  }),
];
