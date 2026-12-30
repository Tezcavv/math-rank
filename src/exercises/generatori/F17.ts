import testi from '../../../content/it/funzioni/F17.json';
import { intero, scegli } from '../../domain/casuale';
import { conSegno, generatore, par, testiEsercizi } from '../aiuti';
import { coordinate, type Punto } from '../figure';
import { lineare, noto, sommaLatex } from '../latex';
import { disequazione } from './A09';
import { trinomio } from './A12';

const t = testiEsercizi(testi);

/** (x - p), oppure solo x se p è 0. */
const fattore = (p: number) => (p === 0 ? 'x' : `(${lineare(1, -p)})`);

export const GENERATORI_F17 = [
  generatore('F17-vertice', 1640, (casuale) => {
    const [a, v, c] = [scegli(casuale, [1, 1, 2, -1, -2]), conSegno(casuale, 1, 5), intero(casuale, -9, 9)];
    const b = -2 * a * v;
    const y = a * v * v + b * v + c;
    return {
      testo: t('vertice', { f: trinomio(a, b, c) }),
      risposta: { modo: 'coppia', valori: [String(v), String(y)], incognite: ['x', 'y'] },
      soluzione: t('vertice.sol', { a, b, conto: `x = -\\frac{${b}}{2 \\cdot ${par(a)}} = ${v}`, sostituisci: sommaLatex(`${a === 1 ? '' : a === -1 ? '-' : `${a} \\cdot `}${par(v)}^2`, `${b} \\cdot ${par(v)}`, noto(c)), y }),
    };
  }),
  generatore('F17-dagli-zeri', 1730, (casuale) => {
    const p = intero(casuale, -6, 3);
    const [q, a] = [p + 2 * intero(casuale, 1, 4), conSegno(casuale, 1, 4)];
    const v = (p + q) / 2;
    return {
      testo: t('zeri', { f: `${a === 1 ? '' : a === -1 ? '-' : a}${fattore(p)}${fattore(q)}` }),
      risposta: { modo: 'coppia', valori: [String(v), String(a * (v - p) * (v - q))], incognite: ['x', 'y'] },
      soluzione: t('zeri.sol', { p, q, meta: `x = \\frac{${p} + ${par(q)}}{2} = ${v}`, d1: `${v} - ${par(p)} = ${v - p}`, d2: `${v} - ${par(q)} = ${v - q}`, y: `y = ${a} \\cdot ${v - p} \\cdot ${par(v - q)} = ${a * (v - p) * (v - q)}` }),
    };
  }),
  generatore('F17-segno', 1830, (casuale) => {
    const p = intero(casuale, -7, 5);
    const [q, a] = [p + intero(casuale, 1, 8), scegli(casuale, [1, -1, 2, -2])];
    const positiva = casuale() < 0.5;
    const interni = a > 0 !== positiva;
    const valore = interni ? `${p} < x < ${q}` : `x < ${p} \\lor x > ${q}`;
    return {
      testo: t(positiva ? 'positiva' : 'negativa', { f: trinomio(a, -a * (p + q), a * p * q) }),
      risposta: disequazione(valore),
      soluzione: t('segno.sol', { p, q, verso: t(a > 0 ? 'su' : 'giu'), dove: t(interni ? 'interni' : 'esterni'), valore }),
    };
  }),
  generatore('F17-dal-vertice', 1930, (casuale) => {
    const [a, v, y, d] = [conSegno(casuale, 1, 3), conSegno(casuale, 1, 4), conSegno(casuale, 1, 9), conSegno(casuale, 1, 3)];
    const p: Punto = [v + d, a * d * d + y];
    const formula = trinomio(a, -2 * a * v, a * v * v + y);
    return {
      testo: t('formula', { v: coordinate([v, y]), p: coordinate(p) }),
      risposta: { modo: 'equivalente', valore: formula },
      soluzione: t('formula.sol', {
        dx: `${v + d} - ${par(v)} = ${d}`, dy: `${p[1]} - ${par(y)} = ${a * d * d}`, q: d * d, conto: `${a * d * d} : ${d * d} = ${a}`,
        compatta: sommaLatex(`${a === 1 ? '' : a === -1 ? '-' : a}(${lineare(1, -v)})^2`, String(y)), formula,
      }),
    };
  }),
];
