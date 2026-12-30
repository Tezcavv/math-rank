import testi from '../../../content/it/geometria/G11.json';
import { intero } from '../../domain/casuale';
import { generatore, risultato, testiEsercizi } from '../aiuti';
import { figura, piano, type Punto, puntoCon, segmento } from '../figure';

const t = testiEsercizi(testi);

export const GENERATORI_G11 = [
  generatore('G11-distanza', 815, (casuale) => {
    const [y, x1] = [intero(casuale, 1, 9), intero(casuale, 0, 5)];
    const x2 = x1 + intero(casuale, 2, 10 - x1);
    const orizzontale = casuale() < 0.5;
    const [a, b]: [Punto, Punto] = orizzontale ? [[x1, y], [x2, y]] : [[y, x1], [y, x2]];
    const testi = { a: `(${a.join(' ; ')})`, b: `(${b.join(' ; ')})` };
    return {
      testo: t('distanza', testi),
      figura: figura(t('distanza.fig', testi), piano(0, 10), segmento(a, b), puntoCon('A', a), puntoCon('B', b)),
      risposta: risultato(x2 - x1),
      soluzione: t(orizzontale ? 'distanzaO.sol' : 'distanzaV.sol', { x1, x2, valore: x2 - x1 }),
    };
  }),
  generatore('G11-simmetrico', 850, (casuale) => {
    const asse = intero(casuale, 3, 7);
    const d = intero(casuale, 1, Math.min(asse, 10 - asse));
    const y = intero(casuale, 1, 9);
    const p: Punto = [asse - d, y];
    return {
      testo: t('simmetrico', { x: p[0], y, asse }),
      figura: figura(t('simmetrico.fig', { x: p[0], y, asse }), piano(0, 10), segmento([asse, 0], [asse, 10], true), puntoCon('P', p)),
      risposta: { modo: 'coppia', valori: [String(asse + d), String(y)], incognite: ['x', 'y'] },
      soluzione: t('simmetrico.sol', { x: p[0], y, asse, d, valore: asse + d }),
    };
  }),
  generatore('G11-quarto-vertice', 880, (casuale) => {
    const [x, y] = [intero(casuale, 0, 5), intero(casuale, 0, 5)];
    const [b, h] = [intero(casuale, 2, 10 - x), intero(casuale, 2, 10 - y)];
    const [p, q, r]: [Punto, Punto, Punto] = [[x, y], [x + b, y], [x + b, y + h]];
    const testi = { a: `(${p.join(' ; ')})`, b: `(${q.join(' ; ')})`, c: `(${r.join(' ; ')})` };
    return {
      testo: t('quarto', testi),
      figura: figura(t('quarto.fig', testi), piano(0, 10), puntoCon('A', p), puntoCon('B', q), puntoCon('C', r)),
      risposta: { modo: 'coppia', valori: [String(x), String(y + h)], incognite: ['x', 'y'] },
      soluzione: t('quarto.sol', { x, y, h, valore: y + h }),
    };
  }),
  generatore('G11-area', 945, (casuale) => {
    const [x, y] = [intero(casuale, 0, 5), intero(casuale, 0, 5)];
    const [b, h] = [intero(casuale, 2, 10 - x), intero(casuale, 2, 10 - y)];
    return {
      testo: t('area', { a: `(${x} ; ${y})`, c: `(${x + b} ; ${y + h})` }),
      risposta: risultato(b * h),
      soluzione: t('area.sol', { x1: x, x2: x + b, y1: y, y2: y + h, b, h, valore: b * h }),
    };
  }),
];
