import testi from '../../../content/it/funzioni/F15.json';
import { type Casuale, intero } from '../../domain/casuale';
import { conSegno, generatore, num, par, pulito, risultato, testiEsercizi } from '../aiuti';
import { lineare, sommaLatex } from '../latex';
import { soluzioniDi } from './A12';

const t = testiEsercizi(testi);

/** Funzione con due formule: la prima prima di p, la seconda da p in poi. */
const cases = (prima: string, dopo: string, p: number) =>
  `\\begin{cases} ${prima} & \\text{${t('se')} } x < ${p} \\\\ ${dopo} & \\text{${t('se')} } x \\ge ${p} \\end{cases}`;

export const GENERATORI_F15 = [
  generatore('F15-calcola', 1640, (casuale) => {
    const { p, a, b, c, d, f } = tratti(casuale);
    const [x1, x2] = [p - intero(casuale, 1, 4), p + intero(casuale, 0, 4)];
    const [y1, y2] = [a * x1 + b, c * x2 + d];
    return {
      testo: t('calcola', { f, x1, x2 }),
      risposta: risultato(y1 + y2),
      soluzione: t('calcola.sol', { x1, x2, p, primo: `${sommaLatex(`${a} \\cdot ${par(x1)}`, String(b))} = ${y1}`, secondo: `${sommaLatex(`${c} \\cdot ${par(x2)}`, String(d))} = ${y2}`, somma: `${y1} + ${par(y2)} = ${y1 + y2}` }),
    };
  }),
  generatore('F15-scaglioni', 1730, (casuale) => {
    const [soglia, m1, dm] = [10 * intero(casuale, 3, 10), intero(casuale, 2, 8) / 10, intero(casuale, 1, 6) / 10];
    const m2 = pulito(m1 + dm);
    const oltre = 5 * intero(casuale, 2, 12);
    const [parte, resto] = [pulito(m1 * soglia), pulito(m2 * oltre)];
    return {
      testo: t('scaglioni', { m1: num(m1), soglia, m2: num(m2), x: soglia + oltre }),
      risposta: risultato(parte + resto),
      soluzione: t('scaglioni.sol', { m1: num(m1), soglia, m2: num(m2), x: soglia + oltre, oltre, parte: num(parte), resto: num(resto), valore: num(parte + resto) }),
    };
  }),
  generatore('F15-senza-salto', 1840, (casuale) => {
    const { p, a, b, c } = tratti(casuale);
    const y = a * p + b;
    const k = y - c * p;
    return {
      testo: t('salto', { f: cases(lineare(a, b), `${lineare(c, 0)} + k`, p) }),
      risposta: risultato(k, { incognita: 'k' }),
      soluzione: t('salto.sol', { p, primo: `${sommaLatex(`${a} \\cdot ${par(p)}`, String(b))} = ${y}`, y, equazione: `${c * p} + k = ${y}`, k }),
    };
  }),
  generatore('F15-equazione', 1940, (casuale) => {
    // Il primo tratto dà una soluzione accettabile; il secondo ne dà una accettabile oppure no.
    const [p, a, c] = [intero(casuale, -2, 4), conSegno(casuale, 1, 4), conSegno(casuale, 1, 4)];
    const [x1, buona] = [p - intero(casuale, 1, 5), casuale() < 0.5];
    const x2 = buona ? p + intero(casuale, 0, 5) : p - intero(casuale, 1, 5);
    const k = intero(casuale, -9, 9);
    const [b, d] = [k - a * x1, k - c * x2];
    return {
      testo: t('equazione', { f: cases(lineare(a, b), lineare(c, d), p), k }),
      risposta: soluzioniDi(...(buona ? [String(x1), String(x2)] : [String(x1)])),
      soluzione: t(buona ? 'equazioneDue.sol' : 'equazioneUna.sol', { p, e1: lineare(a, b), e2: lineare(c, d), k, x1, x2 }),
    };
  }),
];

function tratti(casuale: Casuale) {
  const p = conSegno(casuale, 1, 4);
  const [a, b, c, d] = [conSegno(casuale, 2, 5), conSegno(casuale, 1, 9), conSegno(casuale, 2, 5), conSegno(casuale, 1, 9)];
  return { p, a, b, c, d, f: cases(lineare(a, b), lineare(c, d), p) };
}
