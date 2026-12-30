import testi from '../../../content/it/funzioni/F02.json';
import { intero, scegli } from '../../domain/casuale';
import { conSegno, generatore, par, risultato, testiEsercizi } from '../aiuti';
import { figuraLarga } from '../figure';
import { tabella } from '../grafici';
import { lineare } from '../latex';

const t = testiEsercizi(testi);

export const GENERATORI_F02 = [
  generatore('F02-una-operazione', 900, (casuale) => {
    const [a, x] = [intero(casuale, 3, 12), intero(casuale, 4, 20)];
    const per = casuale() < 0.5;
    return {
      testo: t(per ? 'per' : 'piu', { a, x }),
      risposta: risultato(per ? a * x : a + x),
      soluzione: t(per ? 'per.sol' : 'piu.sol', { a, x, valore: per ? a * x : a + x }),
    };
  }),
  generatore('F02-applica-la-regola', 1030, (casuale) => {
    const [a, b, x] = [intero(casuale, 2, 9), intero(casuale, 1, 12), intero(casuale, 3, 15)];
    return {
      testo: t('applica', { a, b, x }),
      risposta: risultato(a * x + b),
      soluzione: t('applica.sol', { a, b, x, p: a * x, valore: a * x + b }),
    };
  }),
  generatore('F02-torna-indietro', 1130, (casuale) => {
    const [a, b, x] = [intero(casuale, 2, 9), intero(casuale, 1, 12), intero(casuale, 3, 15)];
    return {
      testo: t('indietro', { a, b, y: a * x + b }),
      risposta: risultato(x),
      soluzione: t('indietro.sol', { a, b, y: a * x + b, p: a * x, valore: x }),
    };
  }),
  generatore('F02-trova-la-formula', 1230, (casuale) => {
    const [a, b] = [intero(casuale, 2, 9), conSegno(casuale, 1, 9)];
    const formula = lineare(a, b);
    return {
      testo: t('formula', { y1: a + b, y2: 2 * a + b, y3: 3 * a + b }),
      figura: disegna(a, b),
      risposta: { modo: 'equivalente', valore: formula },
      soluzione: t('formula.sol', { a, y1: a + b, y1p: par(a + b), y2: 2 * a + b, resto: `${a + b} - ${a} = ${b}`, formula }),
    };
  }),
  generatore('F02-molto-piu-avanti', 1330, (casuale) => {
    const [a, b, n] = [intero(casuale, 2, 9), conSegno(casuale, 1, 9), scegli(casuale, [20, 30, 50, 100])];
    return {
      testo: t('avanti', { y1: a + b, y2: 2 * a + b, y3: 3 * a + b, n }),
      figura: disegna(a, b),
      risposta: risultato(a * n + b),
      soluzione: t('avanti.sol', { a, n, y1p: par(a + b), y2: 2 * a + b, passi: n - 1, conto: `${a + b} + ${a} \\cdot ${n - 1}`, valore: a * n + b }),
    };
  }),
  generatore('F02-tabella-con-buchi', 1430, (casuale) => {
    const [a, b] = [intero(casuale, 2, 8), intero(casuale, 1, 12)];
    const x1 = intero(casuale, 2, 5);
    const x2 = x1 + intero(casuale, 2, 4);
    const x3 = x2 + intero(casuale, 2, 6);
    const y = (x: number) => a * x + b;
    return {
      testo: t('buchi', { x1, y1: y(x1), x2, y2: y(x2), x3 }),
      risposta: risultato(y(x3)),
      soluzione: t('buchi.sol', { x1, x2, x3, y1: y(x1), y2: y(x2), dx: x2 - x1, dy: y(x2) - y(x1), a, resto: x3 - x2, d: a * (x3 - x2), valore: y(x3) }),
    };
  }),
];

/** Tabella di y = ax + b per x da 1 a 4. */
function disegna(a: number, b: number) {
  const xs = [1, 2, 3, 4];
  const ys = xs.map((x) => a * x + b);
  return figuraLarga(t('fig', { coppie: xs.map((x, i) => t('coppia', { x, y: ys[i]! })).join(', ') }), tabella([['x', ...xs.map(String)], ['y', ...ys.map((y) => String(y).replace('-', '−'))]]));
}
