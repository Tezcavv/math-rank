import testi from '../../../content/it/numeri/N17.json';
import { intero, scegli } from '../../domain/casuale';
import { generatore, inForma, num, par, ridotta, testiEsercizi } from '../aiuti';
import { frazioneLatex } from '../latex';
import { opposto, razionale, somma } from '../verifica/razionale';
import { fraz } from './N04';
import { comeRadicale, conRadice } from './N15';

const t = testiEsercizi(testi);

export const GENERATORI_N17 = [
  generatore('N17-potenze', 1910, (casuale) => {
    // a^(-m) + b^(p/q) - |c - d|
    const [a, m] = [intero(casuale, 2, 5), intero(casuale, 1, 2)];
    const [b, q, p] = scegli(casuale, [[4, 2, 3], [8, 3, 2], [27, 3, 2], [16, 4, 3], [9, 2, 3], [25, 2, 3], [64, 3, 2], [32, 5, 2]] as const);
    const [c, d] = [intero(casuale, 1, 6), intero(casuale, 7, 15)];
    const potenza = Math.round(b ** (p / q));
    const x = razionale(1, a ** m);
    const valore = somma(somma(x, razionale(potenza)), opposto(razionale(d - c)));
    const e = `${a}^{-${m}} + ${b}^{${fraz(p, q)}} - \\left|${c} - ${d}\\right|`;
    return {
      testo: t('calcola', { e }),
      risposta: ridotta(valore),
      soluzione: t('potenze.sol', {
        p1: `${a}^{-${m}} = ${frazioneLatex(x)}`,
        p2: `${b}^{${fraz(p, q)}} = ${potenza}`,
        p3: `\\left|${c} - ${d}\\right| = ${d - c}`,
        passaggi: `${frazioneLatex(x)} + ${potenza} - ${d - c} = ${frazioneLatex(valore)}`,
      }),
    };
  }),
  generatore('N17-diagonale', 1920, (casuale) => {
    const d = 2 * intero(casuale, 2, 40);
    const l = conRadice(d / 2, 2);
    const valore = conRadice(2 * d, 2);
    return { testo: t('diagonale', { d }), risposta: comeRadicale(valore), soluzione: t('diagonale.sol', { d, l, valore }) };
  }),
  generatore('N17-quadrati', 1950, (casuale) => {
    // (a + √r)² - (√r + b)(√r - b) = a² + b² + 2a√r
    const r = scegli(casuale, [2, 3, 5, 6, 7]);
    const [a, b] = [intero(casuale, 2, 6), intero(casuale, 1, 6)];
    const segno = scegli(casuale, ['+', '-']);
    const primo = `(${a} ${segno} \\sqrt{${r}})^2`;
    const secondo = `(\\sqrt{${r}} + ${b})(\\sqrt{${r}} - ${b})`;
    const v1 = `${a * a + r} ${segno} ${conRadice(2 * a, r)}`;
    const v2 = r - b * b;
    const valore = `${a * a + b * b} ${segno} ${conRadice(2 * a, r)}`;
    return {
      testo: t('calcola', { e: `${primo} - ${secondo}` }),
      risposta: comeRadicale(valore),
      soluzione: t('quadrati.sol', {
        p1: `${primo} = ${v1}`,
        p2: `${secondo} = ${r} - ${b * b} = ${v2}`,
        passaggi: `${v1} - ${par(v2)} = ${valore}`,
      }),
    };
  }),
  generatore('N17-equazione', 1980, (casuale) => {
    // x√r = bx + n, con n multiplo di r - b²: la soluzione è c(√r + b).
    const [r, b] = scegli(casuale, [[3, 1], [5, 1], [5, 2], [6, 1], [6, 2], [7, 1], [7, 2], [11, 3], [10, 2], [13, 3], [2, 1]] as const);
    const c = intero(casuale, 1, 6);
    const d = r - b * b;
    const n = c * d;
    const [fattore, coniugato] = [`\\sqrt{${r}} - ${b}`, `\\sqrt{${r}} + ${b}`];
    const valore = `${conRadice(c, r)} + ${c * b}`;
    return {
      testo: t('equazione', { eq: `x\\sqrt{${r}} = ${b === 1 ? '' : num(b)}x + ${n}` }),
      risposta: inForma(valore, { tipo: 'radicale' }, { incognita: 'x' }),
      soluzione: t('equazione.sol', {
        fattore, n, coniugato,
        passaggi: `${fraz(n, fattore)} = ${fraz(n === 1 ? coniugato : `${n}(${coniugato})`, `${r} - ${b * b}`)} = ${valore}`,
      }),
    };
  }),
];
