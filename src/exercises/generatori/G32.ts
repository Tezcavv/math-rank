import testi from '../../../content/it/geometria/G32.json';
import { intero, mescola, scegli } from '../../domain/casuale';
import { conSegno, daA, generatore, num, par, ridotta, risultato, testiEsercizi } from '../aiuti';
import { coordinate, type Punto } from '../figure';
import { frazioneLatex, lineare } from '../latex';
import { razionale } from '../verifica/razionale';

const t = testiEsercizi(testi);

export const GENERATORI_G32 = [
  generatore('G32-coefficiente', 1540, (casuale) => {
    const [a, d]: [Punto, Punto] = [[intero(casuale, -5, 3), intero(casuale, -5, 5)], [intero(casuale, 1, 6), conSegno(casuale, 1, 8)]];
    const b: Punto = [a[0] + d[0], a[1] + d[1]];
    return {
      testo: t('coefficiente', { a: coordinate(a), b: coordinate(b) }),
      risposta: ridotta(razionale(d[1], d[0])),
      soluzione: t('coefficiente.sol', { x1: par(a[0]), y1: par(a[1]), x2: b[0], y2: b[1], ax: a[0], ay: a[1], valore: frazioneLatex(razionale(d[1], d[0])) }),
    };
  }),
  generatore('G32-quota', 1630, (casuale) => {
    const [m, x, q] = [conSegno(casuale, 1, 6), conSegno(casuale, 1, 6), intero(casuale, -9, 9)];
    const y = m * x + q;
    return {
      testo: t('quota', { m, p: coordinate([x, y]) }),
      risposta: risultato(q),
      soluzione: t('quota.sol', { m, x: par(x), y, mx: m * x, pmx: par(m * x), valore: q }),
    };
  }),
  generatore('G32-due-punti', 1720, (casuale) => {
    const [m, q, x1] = [conSegno(casuale, 1, 5), intero(casuale, -8, 8), conSegno(casuale, 1, 4)];
    // Il secondo punto non sta sull'asse y, altrimenti la risposta si leggerebbe nel testo.
    const x2 = scegli(casuale, daA(x1 + 1, x1 + 4).filter((x) => x !== 0));
    const [y1, y2] = [m * x1 + q, m * x2 + q];
    return {
      testo: t('duePunti', { a: coordinate([x1, y1]), b: coordinate([x2, y2]) }),
      risposta: risultato(q),
      soluzione: t('duePunti.sol', { x1: par(x1), y1: par(y1), x2, y2, m, ay: y1, pmx: par(m * x1), valore: q }),
    };
  }),
  generatore('G32-intersezione', 1830, (casuale) => {
    const [x, y] = [intero(casuale, -5, 5), intero(casuale, -6, 6)];
    const [m1, m2] = mescola(casuale, [-4, -3, -2, -1, 1, 2, 3, 4]).slice(0, 2) as [number, number];
    const [q1, q2] = [y - m1 * x, y - m2 * x];
    return {
      testo: t('intersezione', { r: lineare(m1, q1), s: lineare(m2, q2) }),
      risposta: { modo: 'coppia', valori: [String(x), String(y)], incognite: ['x', 'y'] },
      soluzione: t('intersezione.sol', { r: lineare(m1, q1), s: lineare(m2, q2), eq: lineare(m1 - m2, 0), d: q2 - q1, x, y, m1, px: par(x), q1: par(q1) }),
    };
  }),
  generatore('G32-area-con-gli-assi', 1930, (casuale) => {
    const [m, k] = [conSegno(casuale, 1, 4), intero(casuale, 1, 8)];
    const q = m * k * (casuale() < 0.5 ? 1 : -1);
    const x = -q / m;
    const area = (Math.abs(x) * Math.abs(q)) / 2;
    return {
      testo: t('area', { r: lineare(m, q) }),
      risposta: risultato(area),
      soluzione: t('area.sol', { q, x, ax: Math.abs(x), aq: Math.abs(q), valore: num(area) }),
    };
  }),
];
