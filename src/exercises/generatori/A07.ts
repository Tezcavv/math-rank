import testi from '../../../content/it/algebra/A07.json';
import { intero, scegli } from '../../domain/casuale';
import { conSegno, daA, generatore, mcdInteri, par, poli, risultato, testiEsercizi } from '../aiuti';
import { lineare } from '../latex';
import { comePolinomioRidotto } from './A04';

const t = testiEsercizi(testi);
const segnoDi = (n: number) => (n < 0 ? '-' : '+');
/** (3x)^2 oppure x^2 se il coefficiente è 1. */
const quadratoDi = (a: number, lettera = 'x') => (a === 1 ? `${lettera}^2` : `(${a}${lettera})^2`);

export const GENERATORI_A07 = [
  generatore('A07-prodotto', 1530, (casuale) => {
    const [a, c] = [intero(casuale, 1, 4), intero(casuale, 1, 4)];
    const b = conSegno(casuale, 1, 7);
    const d = scegli(casuale, daA(-7, 7).filter((v) => v !== 0 && a * v + b * c !== 0));
    const e = `(${lineare(a, b)})(${lineare(c, d)})`;
    const valore = poli([a * c, 'x^2'], [a * d + b * c, 'x'], [b * d, '']);
    return {
      testo: t('calcola', { e }),
      risposta: comePolinomioRidotto(valore),
      soluzione: t('prodotto.sol', { passaggi: `${e} = ${poli([a * c, 'x^2'], [a * d, 'x'], [b * c, 'x'], [b * d, ''])} = ${valore}` }),
    };
  }),
  generatore('A07-somma-differenza', 1550, (casuale) => {
    const [a, b] = [intero(casuale, 1, 9), intero(casuale, 1, 12)];
    const [p, q] = casuale() < 0.5 ? [b, -b] : [-b, b];
    const e = `(${lineare(a, p)})(${lineare(a, q)})`;
    const valore = poli([a * a, 'x^2'], [-b * b, '']);
    return {
      testo: t('calcola', { e }),
      risposta: comePolinomioRidotto(valore),
      soluzione: t('differenza.sol', { passaggi: `${e} = ${quadratoDi(a)} - ${b}^2 = ${valore}` }),
    };
  }),
  generatore('A07-quadrato', 1580, (casuale) => {
    const [a, b] = [intero(casuale, 1, 7), conSegno(casuale, 1, 9)];
    const e = `(${lineare(a, b)})^2`;
    const valore = poli([a * a, 'x^2'], [2 * a * b, 'x'], [b * b, '']);
    const doppio = `2 \\cdot ${a === 1 ? 'x' : `${a}x`} \\cdot ${Math.abs(b)}`;
    return {
      testo: t('calcola', { e }),
      risposta: comePolinomioRidotto(valore),
      soluzione: t('quadrato.sol', { passaggi: `${e} = ${quadratoDi(a)} ${segnoDi(b)} ${doppio} + ${Math.abs(b)}^2 = ${valore}` }),
    };
  }),
  generatore('A07-due-lettere', 1640, (casuale) => {
    const a = intero(casuale, 1, 5);
    const b = scegli(casuale, daA(1, 6).filter((v) => mcdInteri(v, a) === 1)) * scegli(casuale, [1, -1]);
    const e = `(${poli([a, 'x'], [b, 'y'])})^2`;
    const valore = poli([a * a, 'x^2'], [2 * a * b, 'xy'], [b * b, 'y^2']);
    const modulo = Math.abs(b);
    const doppio = `2 \\cdot ${poli([a, 'x'])} \\cdot ${poli([modulo, 'y'])}`;
    return {
      testo: t('calcola', { e }),
      risposta: comePolinomioRidotto(valore),
      soluzione: t('quadrato.sol', { passaggi: `${e} = ${quadratoDi(a)} ${segnoDi(b)} ${doppio} + ${quadratoDi(modulo, 'y')} = ${valore}` }),
    };
  }),
  generatore('A07-espressione', 1740, (casuale) => {
    // (ax + b)² - (cx + d)(cx - d)
    const [a, b] = [intero(casuale, 1, 4), conSegno(casuale, 1, 6)];
    const [c, d] = [intero(casuale, 1, 4), intero(casuale, 1, 7)];
    const [primo, secondo] = [`(${lineare(a, b)})^2`, `(${lineare(c, d)})(${lineare(c, -d)})`];
    const s1 = poli([a * a, 'x^2'], [2 * a * b, 'x'], [b * b, '']);
    const s2 = poli([c * c, 'x^2'], [-d * d, '']);
    const aperto = poli([a * a, 'x^2'], [2 * a * b, 'x'], [b * b, ''], [-c * c, 'x^2'], [d * d, '']);
    const valore = poli([a * a - c * c, 'x^2'], [2 * a * b, 'x'], [b * b + d * d, '']);
    return {
      testo: t('calcola', { e: `${primo} - ${secondo}` }),
      risposta: comePolinomioRidotto(valore),
      soluzione: t('espressione.sol', { p1: `${primo} = ${s1}`, p2: `${secondo} = ${s2}`, passaggi: `${aperto} = ${valore}` }),
    };
  }),
  generatore('A07-somma-quadrati', 1840, (casuale) => {
    const a = conSegno(casuale, 2, 9);
    const b = scegli(casuale, daA(-9, 9).filter((v) => v !== 0 && Math.abs(v) !== Math.abs(a)));
    const [s, p] = [a + b, a * b];
    return {
      testo: t('sommaQuadrati', { s, p }),
      risposta: risultato(s * s - 2 * p),
      soluzione: t('sommaQuadrati.sol', { passaggi: `${par(s)}^2 - 2 \\cdot ${par(p)} = ${s * s} ${p < 0 ? '+' : '-'} ${Math.abs(2 * p)} = ${s * s - 2 * p}` }),
    };
  }),
  generatore('A07-reciproco', 1940, (casuale) => {
    // x + c/x = k, quindi x² + c²/x² = k² - 2c. Con k² >= 4c la x esiste.
    const [c, k] = [intero(casuale, 1, 6), intero(casuale, 5, 12)];
    const [inverso, quadrato] = [`x + \\frac{${c}}{x}`, `x^2 + \\frac{${c * c}}{x^2}`];
    return {
      testo: t('reciproco', { inverso, k, quadrato }),
      risposta: risultato(k * k - 2 * c),
      soluzione: t('reciproco.sol', {
        identita: `\\left(${inverso}\\right)^2 = x^2 + ${2 * c} + \\frac{${c * c}}{x^2}`, doppio: 2 * c, k,
        passaggi: `${k}^2 - ${2 * c} = ${k * k} - ${2 * c} = ${k * k - 2 * c}`,
      }),
    };
  }),
];
