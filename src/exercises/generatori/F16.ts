import testi from '../../../content/it/funzioni/F16.json';
import { scegli } from '../../domain/casuale';
import { conSegno, generatore, par, testiEsercizi } from '../aiuti';
import { coordinate, figura, piano, type Punto, puntoCon } from '../figure';
import { curva } from '../grafici';
import { lineare, sommaLatex } from '../latex';

const t = testiEsercizi(testi);

export const GENERATORI_F16 = [
  generatore('F16-vertice-spostato', 1630, (casuale) => {
    const [a, b] = [conSegno(casuale, 1, 9), conSegno(casuale, 1, 9)];
    const assoluto = casuale() < 0.5;
    return {
      testo: t('punta', { f: sommaLatex(assoluto ? `|${lineare(1, -a)}|` : `(${lineare(1, -a)})^2`, String(b)), base: assoluto ? '|x|' : 'x^2' }),
      risposta: { modo: 'coppia', valori: [String(a), String(b)], incognite: ['x', 'y'] },
      soluzione: t('punta.sol', { base: assoluto ? '|x|' : 'x^2', dentro: lineare(1, -a), a, b }),
    };
  }),
  generatore('F16-scrivi-la-formula', 1730, (casuale) => {
    const [a, b] = [conSegno(casuale, 1, 9), conSegno(casuale, 1, 9)];
    const formula = sommaLatex(`(${lineare(1, -a)})^2`, String(b));
    return {
      testo: t('formula', { orizzontale: t(a > 0 ? 'destra' : 'sinistra', { n: Math.abs(a) }), verticale: t(b > 0 ? 'alto' : 'basso', { n: Math.abs(b) }) }),
      risposta: { modo: 'equivalente', valore: formula },
      soluzione: t('formula.sol', { orizzontale: t(a > 0 ? 'destra' : 'sinistra', { n: Math.abs(a) }), dentro: lineare(1, -a), a, prova: `(${sommaLatex(String(a), String(-a))})^2 = 0`, b, formula }),
    };
  }),
  generatore('F16-dove-va-un-punto', 1830, (casuale) => {
    const [x, y, a, b] = [conSegno(casuale, 1, 8), conSegno(casuale, 1, 8), conSegno(casuale, 1, 6), conSegno(casuale, 1, 6)];
    return {
      testo: t('punto', { p: coordinate([x, y]), g: `-f(${lineare(1, -a)})${b > 0 ? '+' : ''}${b}` }),
      risposta: { modo: 'coppia', valori: [String(x + a), String(b - y)], incognite: ['x', 'y'] },
      soluzione: t('punto.sol', { dentro: lineare(1, -a), a, b, y, cx: `x = ${x} + ${par(a)} = ${x + a}`, cy: `y = ${-y} + ${par(b)} = ${b - y}` }),
    };
  }),
  generatore('F16-dal-disegno', 1930, (casuale) => {
    const [a, b, s] = [conSegno(casuale, 1, 3), conSegno(casuale, 1, 4), scegli(casuale, [1, -1])];
    const f = (x: number) => s * (x - a) ** 2 + b;
    const formula = sommaLatex(`${s === 1 ? '' : '-'}(${lineare(1, -a)})^2`, String(b));
    const p: Punto = [a + 1, b + s];
    return {
      testo: t('disegno', { v: coordinate([a, b]), p: coordinate(p) }),
      figura: figura(t('disegno.fig', { v: coordinate([a, b]), p: coordinate(p), verso: t(s === 1 ? 'su' : 'giu') }), piano(-6, 6), curva(f, -6, 6), puntoCon('', [a, b]), puntoCon('', p)),
      risposta: { modo: 'equivalente', valore: formula },
      soluzione: t(s === 1 ? 'disegnoSu.sol' : 'disegnoGiu.sol', { a, b, dentro: lineare(1, -a), prova: `${sommaLatex(`${s === 1 ? '' : '-'}(${sommaLatex(String(a + 1), String(-a))})^2`, String(b))} = ${b + s}`, formula }),
    };
  }),
];
