import testi from '../../../content/it/geometria/G23.json';
import { intero, scegli } from '../../domain/casuale';
import { conSegno, generatore, par, risultato, testiEsercizi } from '../aiuti';
import { coordinate, figura, piano, type Punto, puntoCon, segmento } from '../figure';

const t = testiEsercizi(testi);

export const GENERATORI_G23 = [
  generatore('G23-lati-paralleli', 1120, (casuale) => {
    const [y, x1, x2] = [conSegno(casuale, 1, 6), -intero(casuale, 1, 6), intero(casuale, 1, 6)];
    const orizzontale = casuale() < 0.5;
    const [a, b]: [Punto, Punto] = orizzontale ? [[x1, y], [x2, y]] : [[y, x1], [y, x2]];
    const testi = { a: coordinate(a), b: coordinate(b) };
    return {
      testo: t('paralleli', testi),
      figura: figura(t('paralleli.fig', testi), piano(-6, 6), segmento(a, b), puntoCon('A', a), puntoCon('B', b)),
      risposta: risultato(x2 - x1),
      soluzione: t(orizzontale ? 'paralleliO.sol' : 'paralleliV.sol', { x1, x2, valore: x2 - x1 }),
    };
  }),
  generatore('G23-punto-medio', 1220, (casuale) => {
    const [m, d]: [Punto, Punto] = [[intero(casuale, -5, 5), intero(casuale, -5, 5)], [intero(casuale, 1, 5), conSegno(casuale, 1, 5)]];
    const [a, b]: [Punto, Punto] = [[m[0] - d[0], m[1] - d[1]], [m[0] + d[0], m[1] + d[1]]];
    return {
      testo: t('medio', { a: coordinate(a), b: coordinate(b) }),
      risposta: { modo: 'coppia', valori: [String(m[0]), String(m[1])], incognite: ['x', 'y'] },
      soluzione: t('medio.sol', { x1: a[0], x2: par(b[0]), y1: a[1], y2: par(b[1]), mx: m[0], my: m[1] }),
    };
  }),
  generatore('G23-altro-estremo', 1300, (casuale) => {
    const [a, d]: [Punto, Punto] = [[intero(casuale, -6, 6), intero(casuale, -6, 6)], [conSegno(casuale, 1, 5), conSegno(casuale, 1, 5)]];
    const m: Punto = [a[0] + d[0], a[1] + d[1]];
    const b: Punto = [m[0] + d[0], m[1] + d[1]];
    return {
      testo: t('estremo', { a: coordinate(a), m: coordinate(m) }),
      risposta: { modo: 'coppia', valori: [String(b[0]), String(b[1])], incognite: ['x', 'y'] },
      soluzione: t('estremo.sol', { ax: par(a[0]), ay: par(a[1]), mx: m[0], my: m[1], dx: d[0], dy: d[1], pdx: par(d[0]), pdy: par(d[1]), bx: b[0], by: b[1] }),
    };
  }),
  generatore('G23-distanza', 1360, (casuale) => {
    const [dx, dy, c] = scegli(casuale, [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13]] as const);
    const [x, y] = [intero(casuale, -6, 0), intero(casuale, -6, 0)];
    const [a, b]: [Punto, Punto] = [[x, y], [x + dx, y + dy]];
    const testi = { a: coordinate(a), b: coordinate(b) };
    return {
      testo: t('distanza', testi),
      ...(dx < 10 && dy < 10 && { figura: figura(t('paralleli.fig', testi), piano(-6, 8), segmento(a, b), { tipo: 'linea', punti: [a, [b[0], a[1]], b], tratteggio: true }, puntoCon('A', a, [-0.8, -0.8]), puntoCon('B', b)) }),
      risposta: risultato(c),
      soluzione: t('distanza.sol', { x1: par(x), x2: x + dx, y1: par(y), y2: y + dy, dx, dy, dx2: dx * dx, dy2: dy * dy, s: c * c, valore: c }),
    };
  }),
  generatore('G23-area', 1450, (casuale) => {
    const [x, y, b, h] = [intero(casuale, -6, 0), intero(casuale, -6, 0), 2 * intero(casuale, 1, 3), intero(casuale, 2, 6)];
    const [p, q, r]: [Punto, Punto, Punto] = [[x, y], [x + b, y], [x + intero(casuale, 0, b), y + h]];
    const testi = { a: coordinate(p), b: coordinate(q), c: coordinate(r) };
    return {
      testo: t('area', testi),
      figura: figura(t('area.fig', testi), piano(-6, 6), { tipo: 'poligono', punti: [p, q, r], pieno: true }, puntoCon('A', p, [-0.8, -0.8]), puntoCon('B', q, [0.8, -0.8]), puntoCon('C', r)),
      risposta: risultato((b * h) / 2),
      soluzione: t('area.sol', { x1: par(x), x2: x + b, y1: par(y), y2: y + h, b, h, valore: (b * h) / 2 }),
    };
  }),
];
