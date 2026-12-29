import testi from '../../../content/it/algebra/A12.json';
import { intero, scegli } from '../../domain/casuale';
import { conSegno, daA, generatore, mcdInteri, par, poli, testiEsercizi } from '../aiuti';
import { frazioneLatex, lineare } from '../latex';
import type { RispostaAttesa } from '../verifica';
import { razionale } from '../verifica/razionale';
import { fraz } from './N04';
import { conRadice, estrai } from './N15';

const t = testiEsercizi(testi);
export const soluzioniDi = (...valori: string[]): RispostaAttesa => ({ modo: 'insieme', valori, incognita: 'x' });
export const trinomio = (a: number, b: number, c: number) => poli([a, 'x^2'], [b, 'x'], [c, '']);
export const discriminante = (a: number, b: number, c: number) =>
  `${par(b)}^2 - 4 \\cdot ${par(a)} \\cdot ${par(c)} = ${b * b - 4 * a * c}`;

/** Soluzione con la formula, per un discriminante quadrato perfetto. */
export function conFormula(a: number, b: number, c: number, x1: string, x2: string): string {
  const radice = Math.sqrt(b * b - 4 * a * c);
  const riga = (segno: string, valore: string) => `x = ${fraz(`${-b} ${segno} ${radice}`, 2 * a)} = ${valore}`;
  return t('completa.sol', { a, b, c, delta: discriminante(a, b, c), f1: riga('+', x1), f2: riga('-', x2) });
}

export const GENERATORI_A12 = [
  generatore('A12-pura', 1630, (casuale) => {
    const [a, d] = [intero(casuale, 1, 5), intero(casuale, 1, 4)];
    const n = scegli(casuale, daA(1, 11).filter((v) => mcdInteri(v, d) === 1));
    // a·d²·x² - a·n² = 0
    const x = frazioneLatex(razionale(n, d));
    const q = frazioneLatex(razionale(n * n, d * d));
    return {
      testo: t('risolvi', { e: `${poli([a * d * d, 'x^2'], [-a * n * n, ''])} = 0` }),
      risposta: soluzioniDi(x, `-${x}`),
      soluzione: t('pura.sol', { p1: `x^2 = ${q}`, q, x1: x, x2: `-${x}` }),
    };
  }),
  generatore('A12-spuria', 1660, (casuale) => {
    const a = intero(casuale, 1, 5);
    const n = scegli(casuale, daA(-9, 9).filter((v) => v !== 0 && mcdInteri(v, a) === 1));
    const k = intero(casuale, 1, 4);
    // k·x·(ax + n) = 0
    const x2 = frazioneLatex(razionale(-n, a));
    const interno = poli([a, 'x'], [n, '']);
    const f = poli([k, 'x']);
    return {
      testo: t('risolvi', { e: `${poli([k * a, 'x^2'], [k * n, 'x'])} = 0` }),
      risposta: soluzioniDi('0', x2),
      soluzione: t('spuria.sol', { f, p1: `${f}(${interno}) = 0`, p2: `${interno} = 0`, x2 }),
    };
  }),
  generatore('A12-completa', 1740, (casuale) => {
    const x1 = scegli(casuale, daA(-7, 9).filter((v) => v !== 0));
    const x2 = scegli(casuale, daA(-9, 9).filter((v) => v < x1 && v !== -x1 && v !== 0));
    return completa(1, -(x1 + x2), x1 * x2, String(x1), String(x2));
  }),
  generatore('A12-frazionaria', 1830, (casuale) => {
    // (dx - n)(x - m) = 0
    const d = intero(casuale, 2, 5);
    const n = scegli(casuale, daA(-9, 9).filter((v) => v !== 0 && mcdInteri(v, d) === 1));
    const m = scegli(casuale, daA(-5, 5).filter((v) => v !== 0 && d * v + n !== 0));
    const [f, i] = [frazioneLatex(razionale(n, d)), String(m)];
    return n > d * m ? completa(d, -(d * m + n), n * m, f, i) : completa(d, -(d * m + n), n * m, i, f);
  }),
  generatore('A12-irrazionale', 1870, (casuale) => {
    // x² - 2px + (p² - n) = 0, con soluzioni p ± √n
    const p = conSegno(casuale, 1, 6);
    const n = scegli(casuale, [2, 3, 5, 6, 7, 8, 10, 11, 12].filter((v) => v !== p * p));
    const [b, c] = [-2 * p, p * p - n];
    const [k, r] = estrai(n);
    const radicale = conRadice(k, r);
    const [x1, x2] = [`${p} + ${radicale}`, `${p} - ${radicale}`];
    const riga = (segno: string, valore: string) => `x = ${fraz(`${-b} ${segno} \\sqrt{${4 * n}}`, 2)} = ${valore}`;
    return {
      testo: t('risolvi', { e: `${trinomio(1, b, c)} = 0` }),
      risposta: soluzioniDi(x1, x2),
      soluzione: t('completa.sol', { a: 1, b, c, delta: discriminante(1, b, c), f1: riga('+', x1), f2: riga('-', x2) }),
    };
  }),
  generatore(
    'A12-quante',
    1760,
    (casuale) => {
      const caso = intero(casuale, 0, 2);
      const a = intero(casuale, 1, 4);
      let [b, c] = [conSegno(casuale, 1, 9), conSegno(casuale, 1, 9)];
      if (caso === 1) {
        // a(x + m)² = 0
        const m = conSegno(casuale, 1, 6);
        [b, c] = [2 * a * m, a * m * m];
      } else if (caso === 0) c = Math.ceil((b * b + 1) / (4 * a)) + intero(casuale, 0, 5);
      else if (b * b - 4 * a * c <= 0) c = -Math.abs(c);
      const nome = (['zero', 'una', 'due'] as const)[caso]!;
      return {
        testo: t('quante', { e: `${trinomio(a, b, c)} = 0` }),
        risposta: { modo: 'scelta', opzioni: [t('zero'), t('una'), t('due')], corretta: caso },
        soluzione: t('quante.sol', { delta: discriminante(a, b, c), spiegazione: t(`${nome}.sol`) }),
      };
    },
    false,
  ),
  generatore('A12-da-sviluppare', 1940, (casuale) => {
    // (2x + p)² - (x + q)(x - q) = mx + n, che diventa 3(x - x1)(x - x2) = 0.
    const [p, q] = [conSegno(casuale, 1, 5), intero(casuale, 1, 6)];
    const x1 = scegli(casuale, daA(-3, 6).filter((v) => v !== 0));
    const x2 = scegli(casuale, daA(-6, 5).filter((v) => v < x1 && v !== -x1 && v !== 0 && 4 * p + 3 * (x1 + v) !== 0));
    const [s, prodotto] = [x1 + x2, x1 * x2];
    const destra = lineare(4 * p + 3 * s, p * p + q * q - 3 * prodotto);
    return {
      testo: t('risolvi', { e: `(${lineare(2, p)})^2 - (x+${q})(x-${q}) = ${destra}` }),
      risposta: soluzioniDi(String(x1), String(x2)),
      soluzione: t('sviluppare.sol', {
        p1: `${poli([4, 'x^2'], [4 * p, 'x'], [p * p, ''], [-1, 'x^2'], [q * q, ''])} = ${destra}`,
        p2: `${trinomio(3, -3 * s, 3 * prodotto)} = 0`,
        p3: `${trinomio(1, -s, prodotto)} = 0`,
        formula: conFormula(1, -s, prodotto, String(x1), String(x2)),
      }),
    };
  }),
];

function completa(a: number, b: number, c: number, x1: string, x2: string) {
  return {
    testo: t('risolvi', { e: `${trinomio(a, b, c)} = 0` }),
    risposta: soluzioniDi(x1, x2),
    soluzione: conFormula(a, b, c, x1, x2),
  };
}
