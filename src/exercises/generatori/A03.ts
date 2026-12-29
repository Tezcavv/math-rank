import testi from '../../../content/it/algebra/A03.json';
import { intero, scegli } from '../../domain/casuale';
import { daA, generatore, mcdInteri, ridotta, risultato, testiEsercizi } from '../aiuti';
import { frazioneLatex } from '../latex';
import { prodotto, razionale, somma } from '../verifica/razionale';
import { fraz } from './N04';

const t = testiEsercizi(testi);

/* Valore di espressioni letterali. Niente numeri negativi: arrivano con N10, che è più avanti. */

export const GENERATORI_A03 = [
  generatore('A03-lineare', 1040, (casuale) => {
    const [a, x, b] = [intero(casuale, 2, 9), intero(casuale, 2, 12), intero(casuale, 1, 20)];
    const segno = a * x > b && casuale() < 0.5 ? '-' : '+';
    const valore = segno === '+' ? a * x + b : a * x - b;
    return {
      testo: t('una', { ax: `x = ${x}`, e: `${a}x ${segno} ${b}` }),
      risposta: risultato(valore),
      soluzione: t('sol', { passaggi: `${a} \\cdot ${x} ${segno} ${b} = ${a * x} ${segno} ${b} = ${valore}` }),
    };
  }),
  generatore('A03-formula', 1140, (casuale) => {
    if (casuale() < 0.5) {
      const p = intero(casuale, 2, 9);
      const [g, h] = [p + 2 * intero(casuale, 1, 5), intero(casuale, 2, 12)];
      const valore = ((g + p) * h) / 2;
      return {
        testo: t('trapezio', { g, p, h }),
        risposta: risultato(valore),
        soluzione: t('formula.sol', { passaggi: `\\frac{(${g} + ${p}) \\cdot ${h}}{2} = \\frac{${(g + p) * h}}{2} = ${valore}` }),
      };
    }
    const [a, s] = [2 * intero(casuale, 1, 5), intero(casuale, 2, 9)];
    const valore = (a * s * s) / 2;
    return {
      testo: t('velocita', { a, s }),
      risposta: risultato(valore),
      soluzione: t('formula.sol', { passaggi: `\\frac{${a} \\cdot ${s}^2}{2} = \\frac{${a * s * s}}{2} = ${valore}` }),
    };
  }),
  generatore('A03-due-lettere', 1240, (casuale) => {
    const [k, a, b] = [intero(casuale, 2, 5), intero(casuale, 2, 6), intero(casuale, 2, 6)];
    const [e, conto, passaggio, valore] = scegli(casuale, [
      [`${k}a^2 + ab`, `${k} \\cdot ${a}^2 + ${a} \\cdot ${b}`, `${k * a * a} + ${a * b}`, k * a * a + a * b],
      [`${k}ab^2 - b`, `${k} \\cdot ${a} \\cdot ${b}^2 - ${b}`, `${k * a * b * b} - ${b}`, k * a * b * b - b],
      [`${k}(a + b)^2 - ab`, `${k} \\cdot (${a} + ${b})^2 - ${a} \\cdot ${b}`, `${k * (a + b) ** 2} - ${a * b}`, k * (a + b) ** 2 - a * b],
    ] as const);
    return {
      testo: t('due', { ax: `a = ${a}`, ay: `b = ${b}`, e }),
      risposta: risultato(valore),
      soluzione: t('potenze.sol', { passaggi: `${conto} = ${passaggio} = ${valore}` }),
    };
  }),
  generatore('A03-frazioni', 1320, (casuale) => {
    const q = intero(casuale, 2, 5);
    const p = scegli(casuale, daA(1, q + 2).filter((n) => mcdInteri(n, q) === 1));
    const [a, b] = [intero(casuale, 2, 9), intero(casuale, 1, 6)];
    const x = razionale(p, q);
    const [primo, secondo] = [prodotto(razionale(a), prodotto(x, x)), prodotto(razionale(b), x)];
    const valore = somma(primo, secondo);
    const e = `${a}x^2 + ${b === 1 ? '' : b}x`;
    const conto = `${a} \\cdot \\left(${fraz(p, q)}\\right)^2 + ${b === 1 ? '' : `${b} \\cdot `}${fraz(p, q)}`;
    return {
      testo: t('una', { ax: `x = ${fraz(p, q)}`, e }),
      risposta: ridotta(valore),
      soluzione: t('potenze.sol', {
        passaggi: `${conto} = ${a} \\cdot ${fraz(p * p, q * q)} + ${frazioneLatex(secondo)} = ${frazioneLatex(primo)} + ${frazioneLatex(secondo)} = ${frazioneLatex(valore)}`,
      }),
    };
  }),
  generatore('A03-coefficiente', 1360, (casuale) => {
    const [k, x, b] = [intero(casuale, 2, 9), intero(casuale, 2, 6), intero(casuale, 2, 9)];
    const v = k * x * x + b * x;
    return {
      testo: t('coefficiente', { b, x, v }),
      risposta: risultato(k, { incognita: 'k' }),
      soluzione: t('coefficiente.sol', { b, x, v, q: x * x, bx: b * x, resto: k * x * x, valore: k }),
    };
  }),
  generatore('A03-blocco', 1450, (casuale) => {
    // Si conosce solo pa + qb: a e b non si possono trovare, ma non servono.
    const [p, q] = scegli(casuale, [[2, 3], [3, 2], [1, 2], [2, 1], [3, 5], [4, 3], [5, 2], [3, 4]] as const);
    const [k, v, c] = [intero(casuale, 2, 5), intero(casuale, 5, 20), intero(casuale, 1, 9)];
    const termine = (n: number, lettera: string) => `${n === 1 ? '' : n}${lettera}`;
    const blocco = `${termine(p, 'a')} + ${termine(q, 'b')}`;
    const e = `${k * p}a + ${k * q}b - ${c}`;
    return {
      testo: t('blocco', { blocco, v, e }),
      risposta: risultato(k * v - c),
      soluzione: t('blocco.sol', { k, blocco, parte: `${k * p}a + ${k * q}b`, conto: `${k} \\cdot ${v} - ${c} = ${k * v} - ${c} = ${k * v - c}` }),
    };
  }),
];
