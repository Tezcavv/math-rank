import testi from '../../../content/it/geometria/G36.json';
import { type Casuale, intero, scegli } from '../../domain/casuale';
import { conSegno, generatore, par, testiEsercizi } from '../aiuti';
import { coordinate, type Punto } from '../figure';
import { type RispostaAttesa } from '../verifica';

const t = testiEsercizi(testi);

const punto = (casuale: Casuale): Punto => [intero(casuale, -6, 6), intero(casuale, -6, 6)];

const coppia = ([x, y]: Punto): RispostaAttesa => ({ modo: 'coppia', valori: [String(x), String(y)], incognite: ['x', 'y'] });

export const GENERATORI_G36 = [
  generatore('G36-traslazione', 1630, (casuale) => {
    const [a, b] = [punto(casuale), punto(casuale)];
    const d: Punto = [conSegno(casuale, 1, 6), conSegno(casuale, 1, 6)];
    const fine: Punto = [a[0] + d[0], a[1] + d[1]];
    const nuovo: Punto = [b[0] + d[0], b[1] + d[1]];
    return {
      testo: t('traslazione', { a: coordinate(a), fine: coordinate(fine), b: coordinate(b) }),
      risposta: coppia(nuovo),
      soluzione: t('traslazione.sol', { ax: par(a[0]), ay: par(a[1]), fx: fine[0], fy: fine[1], dx: d[0], dy: d[1], pdx: par(d[0]), pdy: par(d[1]), bx: b[0], by: b[1], x: nuovo[0], y: nuovo[1] }),
    };
  }),
  generatore('G36-simmetria-assiale', 1720, (casuale) => {
    const [p, k] = [punto(casuale), intero(casuale, -4, 4)];
    const verticale = casuale() < 0.5;
    const nuovo: Punto = verticale ? [2 * k - p[0], p[1]] : [p[0], 2 * k - p[1]];
    return {
      testo: t(verticale ? 'verticale' : 'orizzontale', { p: coordinate(p), k }),
      risposta: coppia(nuovo),
      soluzione: t(verticale ? 'verticale.sol' : 'orizzontale.sol', { k: par(k), px: par(p[0]), py: par(p[1]), x: nuovo[0], y: nuovo[1] }),
    };
  }),
  generatore('G36-centro-e-diagonale', 1830, (casuale) => {
    const [p, c] = [punto(casuale), punto(casuale)];
    const caso = scegli(casuale, ['centrale', 'bisettrice', 'rotazione'] as const);
    const nuovi: Record<typeof caso, Punto> = { centrale: [2 * c[0] - p[0], 2 * c[1] - p[1]], bisettrice: [p[1], p[0]], rotazione: [-p[1] + 0, p[0]] };
    const nuovo = nuovi[caso];
    return {
      testo: t(caso, { p: coordinate(p), c: coordinate(c) }),
      risposta: coppia(nuovo),
      soluzione: t(`${caso}.sol`, { cx: par(c[0]), cy: par(c[1]), px: par(p[0]), py: par(p[1]), x: nuovo[0], y: nuovo[1] }),
    };
  }),
  generatore('G36-composizione', 1930, (casuale) => {
    const [p, a] = [punto(casuale), intero(casuale, -4, 4)];
    const b = a + conSegno(casuale, 1, 5);
    const mezzo = 2 * a - p[0];
    if (casuale() < 0.5) {
      return {
        testo: t('dueAssi', { p: coordinate(p), a, b }),
        risposta: coppia([2 * b - mezzo, p[1]]),
        soluzione: t('dueAssi.sol', { a: par(a), b: par(b), px: par(p[0]), py: p[1], mezzo, pm: par(mezzo), x: 2 * b - mezzo, d: 2 * (b - a) }),
      };
    }
    // Rotazione di 90° in senso antiorario intorno a C: lo spostamento (u ; v) diventa (-v ; u).
    const c: Punto = [a, intero(casuale, -4, 4)];
    const [u, v] = [p[0] - c[0], p[1] - c[1]];
    return {
      testo: t('ruotaCentro', { p: coordinate(p), c: coordinate(c) }),
      risposta: coppia([c[0] - v, c[1] + u]),
      soluzione: t('ruotaCentro.sol', { px: p[0], py: p[1], cx: c[0], cy: c[1], pcx: par(c[0]), pcy: par(c[1]), u, v, meno: -v + 0, pmeno: par(-v + 0), pu: par(u), x: c[0] - v, y: c[1] + u }),
    };
  }),
];
