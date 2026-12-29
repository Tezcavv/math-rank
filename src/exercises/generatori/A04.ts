import testi from '../../../content/it/algebra/A04.json';
import { intero } from '../../domain/casuale';
import { conSegno, generatore, inForma, poli, testiEsercizi } from '../aiuti';

const t = testiEsercizi(testi);

export const comePolinomioRidotto = (valore: string) => inForma(valore, { tipo: 'polinomio' });

/** Lettera con esponente: ("x", 1) diventa "x", ("x", 3) "x^3". */
const lettera = (nome: string, esponente: number) => (esponente === 0 ? '' : esponente === 1 ? nome : `${nome}^${esponente}`);

export const GENERATORI_A04 = [
  generatore('A04-simili', 1130, (casuale) => {
    const [a, b] = [conSegno(casuale, 2, 9), conSegno(casuale, 2, 9)];
    const c = conSegno(casuale, 1, 9);
    // Nessuna delle due lettere deve sparire.
    const c1 = a + c === 0 ? 2 * c : c;
    const d = conSegno(casuale, 1, 9);
    const d1 = b + d === 0 ? 2 * d : d;
    const [cx, cy] = [a + c1, b + d1];
    const e = poli([a, 'x'], [b, 'y'], [c1, 'x'], [d1, 'y']);
    const valore = poli([cx, 'x'], [cy, 'y']);
    return {
      testo: t('semplifica', { e }),
      risposta: comePolinomioRidotto(valore),
      soluzione: t('simili.sol', { cx, cy, passaggi: `${e} = ${valore}` }),
    };
  }),
  generatore('A04-monomi', 1180, (casuale) => {
    const [a, b] = [conSegno(casuale, 2, 7), conSegno(casuale, 2, 7)];
    const [m, n, p, q] = [intero(casuale, 1, 3), intero(casuale, 1, 3), intero(casuale, 1, 4), intero(casuale, 0, 3)];
    const e = `${poli([a, lettera('x', m) + lettera('y', n)])} \\cdot (${poli([b, lettera('x', p) + lettera('y', q)])})`;
    const valore = poli([a * b, lettera('x', m + p) + lettera('y', n + q)]);
    const y = q === 0 ? lettera('y', n) : `y^{${n}+${q}}`;
    return {
      testo: t('moltiplica', { e }),
      risposta: comePolinomioRidotto(valore),
      soluzione: t('monomi.sol', { passaggi: `${e} = ${a * b}x^{${m}+${p}}${y} = ${valore}` }),
    };
  }),
  generatore('A04-parentesi', 1230, (casuale) => {
    const [a, b, c] = [intero(casuale, 2, 9), conSegno(casuale, 1, 9), conSegno(casuale, 1, 9)];
    const [g, h] = [conSegno(casuale, 1, 9), conSegno(casuale, 1, 9)];
    const d = [2, 3, 4, 5].filter((n) => n !== a)[intero(casuale, 0, 2)]!;
    const [primo, secondo] = [poli([a, 'x^2'], [b, 'x'], [c, '']), poli([d, 'x^2'], [g, 'x'], [h, ''])];
    const e = `(${primo}) - (${secondo})`;
    const valore = poli([a - d, 'x^2'], [b - g, 'x'], [c - h, '']);
    // Il termine 1z serve solo a far scrivere il segno davanti al primo termine; poi si toglie.
    const senza = `${primo}${poli([1, 'z'], [-d, 'x^2'], [-g, 'x'], [-h, '']).slice(1)}`;
    return {
      testo: t('togliParentesi', { e }),
      risposta: comePolinomioRidotto(valore),
      soluzione: t('sottrazione.sol', { passaggi: `${e} = ${senza} = ${valore}` }),
    };
  }),
  generatore('A04-distributiva', 1280, (casuale) => {
    // ax(bx + c) - d(ex + f)
    const [a, b, c] = [intero(casuale, 2, 6), intero(casuale, 1, 5), conSegno(casuale, 1, 7)];
    const [d, g, h] = [intero(casuale, 2, 6), intero(casuale, 1, 5), conSegno(casuale, 1, 7)];
    const e = `${a}x(${poli([b, 'x'], [c, ''])}) - ${d}(${poli([g, 'x'], [h, ''])})`;
    const aperto = poli([a * b, 'x^2'], [a * c, 'x'], [-d * g, 'x'], [-d * h, '']);
    const valore = poli([a * b, 'x^2'], [a * c - d * g, 'x'], [-d * h, '']);
    return {
      testo: t('togliParentesi', { e }),
      risposta: comePolinomioRidotto(valore),
      soluzione: t('distributiva.sol', { passaggi: `${e} = ${aperto} = ${valore}` }),
    };
  }),
  generatore('A04-polinomio-mancante', 1350, (casuale) => {
    // Quale polinomio va sommato al primo per ottenere il secondo?
    const [a, b, c] = [intero(casuale, 2, 7), conSegno(casuale, 1, 9), conSegno(casuale, 1, 9)];
    const d = [2, 3, 4, 5, 6, 7].filter((n) => n !== a)[intero(casuale, 0, 4)]!;
    const [g, h] = [conSegno(casuale, 1, 9), conSegno(casuale, 1, 9)];
    const [primo, somma] = [poli([a, 'x^2'], [b, 'x'], [c, '']), poli([d, 'x^2'], [g, 'x'], [h, ''])];
    const valore = poli([d - a, 'x^2'], [g - b, 'x'], [h - c, '']);
    const senza = `${somma}${poli([1, 'z'], [-a, 'x^2'], [-b, 'x'], [-c, '']).slice(1)}`;
    return {
      testo: t('mancante', { primo, somma }),
      risposta: comePolinomioRidotto(valore),
      soluzione: t('mancante.sol', { passaggi: `(${somma}) - (${primo}) = ${senza} = ${valore}` }),
    };
  }),
  generatore('A04-area', 1450, (casuale) => {
    // Rettangolo (ax + b)·cx meno rettangolo (x + e)·dx, che ci sta dentro.
    const [a, b, c] = [intero(casuale, 2, 5), intero(casuale, 2, 9), intero(casuale, 3, 6)];
    const [d, e] = [intero(casuale, 2, c - 1), intero(casuale, 1, b)];
    const valore = poli([a * c - d, 'x^2'], [b * c - d * e, 'x']);
    return {
      testo: t('area', { a, b, c, d, e }),
      risposta: comePolinomioRidotto(valore),
      soluzione: t('area.sol', {
        grande: `${c}x(${a}x + ${b}) = ${a * c}x^2 + ${b * c}x`,
        piccola: `${d}x(x + ${e}) = ${d}x^2 + ${d * e}x`,
        passaggi: `(${a * c}x^2 + ${b * c}x) - (${d}x^2 + ${d * e}x) = ${a * c}x^2 + ${b * c}x - ${d}x^2 - ${d * e}x = ${valore}`,
      }),
    };
  }),
];
