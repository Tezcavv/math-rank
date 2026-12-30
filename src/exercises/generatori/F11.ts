import testi from '../../../content/it/funzioni/F11.json';
import { intero, mescola, scegli } from '../../domain/casuale';
import { conSegno, daA, generatore, par, risultato, testiEsercizi } from '../aiuti';
import { coordinate, figura, piano, type Punto, puntoCon } from '../figure';
import { sommaLatex } from '../latex';
import { soluzioniDi, trinomio } from './A12';

const t = testiEsercizi(testi);

export const GENERATORI_F11 = [
  generatore('F11-calcola', 1530, (casuale) => {
    const [a, b, c, x] = [conSegno(casuale, 1, 3), conSegno(casuale, 1, 6), conSegno(casuale, 1, 9), conSegno(casuale, 2, 5)];
    return {
      testo: t('calcola', { f: trinomio(a, b, c), x }),
      risposta: risultato(a * x * x + b * x + c),
      soluzione: t('calcola.sol', { x, conto: sommaLatex(`${a === 1 ? '' : a === -1 ? '-' : `${a} \\cdot `}${par(x)}^2`, `${b} \\cdot ${par(x)}`, String(c)), passo: sommaLatex(String(a * x * x), String(b * x), String(c)), valore: a * x * x + b * x + c }),
    };
  }),
  generatore('F11-controimmagini', 1640, (casuale) => {
    const [x, a, c] = [intero(casuale, 1, 7), scegli(casuale, [1, 1, 2, 3, -1, -2]), conSegno(casuale, 1, 12)];
    const y = a * x * x + c;
    return {
      testo: t('contro', { f: trinomio(a, 0, c), y }),
      risposta: soluzioniDi(String(x), String(-x)),
      soluzione: t('contro.sol', { equazione: `${trinomio(a, 0, c)} = ${y}`, passo: `${trinomio(a, 0, 0)} = ${y - c}`, quadrato: a === 1 ? '' : `\n\n$x^2 = ${x * x}$`, x, q: x * x }),
    };
  }),
  generatore('F11-immagine-di-un-insieme', 1730, (casuale) => {
    const c = conSegno(casuale, 1, 9);
    const k = intero(casuale, 1, 4);
    const altri = mescola(casuale, daA(-6, 6).filter((v) => Math.abs(v) !== k)).slice(0, 2);
    const dominio = [-k, k, ...altri].toSorted((a, b) => a - b);
    const immagine = [...new Set(dominio.map((x) => x * x + c))].toSorted((a, b) => a - b);
    return {
      testo: t('immagine', { f: trinomio(1, 0, c), dominio: dominio.join('$, $') }),
      risposta: { modo: 'insieme', valori: immagine.map(String) },
      soluzione: t('immagine.sol', { conti: dominio.map((x) => `$${sommaLatex(`${par(x)}^2`, String(c))} = ${x * x + c}$`).join('\n\n'), k, y: k * k + c, immagine: immagine.join('$, $') }),
    };
  }),
  generatore('F11-dal-grafico', 1830, (casuale) => {
    const xs = [-intero(casuale, 4, 6), -intero(casuale, 1, 3), intero(casuale, 1, 3), intero(casuale, 4, 6)];
    const ys = mescola(casuale, daA(-5, 6)).slice(0, 4);
    const punti = xs.map((x, i): Punto => [x, ys[i]!]);
    const [min, max] = [Math.min(...ys), Math.max(...ys)];
    return {
      testo: t('grafico', { a: xs[0]!, b: xs[3]!, nome: scegli(casuale, ['f', 'g', 'h', 'p', 'q', 's']) }),
      figura: figura(t('grafico.fig', { punti: punti.map(coordinate).join(', ') }), piano(-6, 6), { tipo: 'linea', punti }, punti.flatMap((p) => puntoCon('', p))),
      risposta: { modo: 'coppia', valori: [String(min), String(max)], incognite: ['m', 'M'] },
      soluzione: t('grafico.sol', { min, max }),
    };
  }),
  generatore('F11-coefficienti-nascosti', 1930, (casuale) => {
    const [a, b, k] = [conSegno(casuale, 1, 4), conSegno(casuale, 1, 9), intero(casuale, 3, 5)];
    const [p, q] = [a + b, 4 * a + 2 * b];
    const valore = a * k * k + b * k;
    return {
      testo: t('nascosti', { p, q, k }),
      risposta: risultato(valore),
      soluzione: t('nascosti.sol', { p, q, doppio: `2 \\cdot ${par(p)} = ${2 * p}`, diff: `${q} - ${par(2 * p)} = ${2 * a}`, a, conto: `${p} - ${par(a)} = ${b}`, b, finale: `${a} \\cdot ${k}^2 + ${par(b)} \\cdot ${k} = ${valore}` }),
    };
  }),
];
