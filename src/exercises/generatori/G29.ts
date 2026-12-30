import testi from '../../../content/it/geometria/G29.json';
import { intero, mescola } from '../../domain/casuale';
import { daA, generatore, risultato, testiEsercizi } from '../aiuti';
import { type Elemento, figura, poligono, scritta, segmento } from '../figure';
import { lineare } from '../latex';

const t = testiEsercizi(testi);

export const GENERATORI_G29 = [
  generatore('G29-diagonali', 1550, (casuale) => {
    const [x, m, n] = [intero(casuale, 2, 10), intero(casuale, 3, 5), intero(casuale, 1, 2)];
    const meta = m * x + intero(casuale, 1, 8);
    const [e1, e2] = [lineare(m, meta - m * x), lineare(n, meta - n * x)];
    return {
      testo: t('diagonali', { e1, e2 }),
      figura: figura(t('diagonali.fig', { e1, e2 }), poligono([[0, 0], [1.6, 0], [2.1, 1], [0.5, 1]], { vertici: ['A', 'B', 'C', 'D'] }), segmento([0, 0], [2.1, 1]), segmento([1.6, 0], [0.5, 1]), scritta('O', [1.05, 0.5], [0, 1])),
      risposta: risultato(2 * meta),
      soluzione: t('diagonali.sol', { x, k: m - n, d: (m - n) * x, m, q: meta - m * x, meta, valore: 2 * meta }),
    };
  }),
  generatore('G29-talete', 1640, (casuale) => {
    const [p, q] = mescola(casuale, daA(2, 7)).slice(0, 2) as [number, number];
    const [k, j] = mescola(casuale, daA(1, 5)).slice(0, 2) as [number, number];
    return {
      testo: t('talete', { ab: p * k, bc: q * k, de: p * j }),
      figura: figura(t('talete.fig', { ab: p * k, bc: q * k, de: p * j }), talete()),
      risposta: risultato(q * j),
      soluzione: t('talete.sol', { ab: p * k, bc: q * k, de: p * j, valore: q * j }),
    };
  }),
  generatore('G29-parallela-al-lato', 1740, (casuale) => {
    const [p, q, k, j] = [intero(casuale, 2, 6), intero(casuale, 1, 6), intero(casuale, 1, 4), intero(casuale, 1, 4)];
    const [ad, db, ae, ec] = [p * k, q * k, p * j, q * j];
    return {
      testo: t('parallela', { ad, db, ae }),
      figura: figura(t('parallela.fig', { ad, db, ae }), poligono([[0, 0], [2, 0], [0.8, 1.5]], { vertici: ['B', 'C', 'A'] }), segmento([0.32, 0.6], [1.52, 0.6]), scritta('D', [0.32, 0.6], [-0.9, 0]), scritta('E', [1.52, 0.6], [0.9, 0])),
      risposta: risultato(ae + ec),
      soluzione: t('parallela.sol', { ad, db, ae, ec, valore: ae + ec }),
    };
  }),
  generatore('G29-punti-medi', 1830, (casuale) => {
    if (casuale() < 0.5) {
      const [d1, d2] = [intero(casuale, 8, 30), intero(casuale, 8, 30)];
      return { testo: t('quadrilatero', { d1, d2 }), risposta: risultato(d1 + d2), soluzione: t('quadrilatero.sol', { d1, d2, valore: d1 + d2 }) };
    }
    const p = intero(casuale, 12, 60);
    return { testo: t('triangolo', { p }), risposta: risultato(2 * p), soluzione: t('triangolo.sol', { p, valore: 2 * p }) };
  }),
  generatore('G29-trapezio', 1930, (casuale) => {
    const [q, minore, k] = [intero(casuale, 3, 5), intero(casuale, 3, 15), intero(casuale, 1, 5)];
    const p = intero(casuale, 1, q - 1);
    const maggiore = minore + k * q;
    return {
      testo: t(p === 1 ? 'trapezioUno' : 'trapezio', { maggiore, minore, p, q }),
      figura: figura(t('trapezio.fig', { maggiore, minore }), poligono([[0, 0], [2, 0], [1.4, 1.2], [0.4, 1.2]], { vertici: ['A', 'B', 'C', 'D'] }), segmento([0.4 * (1 - p / q), 1.2 * (1 - p / q)], [2 - 0.6 * (1 - p / q), 1.2 * (1 - p / q)]), scritta('E', [0.4 * (1 - p / q), 1.2 * (1 - p / q)], [-0.9, 0]), scritta('F', [2 - 0.6 * (1 - p / q), 1.2 * (1 - p / q)], [0.9, 0])),
      risposta: risultato(minore + k * p),
      soluzione: t('trapezio.sol', { maggiore, minore, p, q, d: k * q, pezzo: k * p, valore: minore + k * p }),
    };
  }),
];

/** Tre parallele tagliate da due rette, nei punti A, B, C e D, E, F. */
function talete(): Elemento[] {
  const righe = [['A', 'D', 1.5], ['B', 'E', 0.6], ['C', 'F', 0]] as const;
  return [
    segmento([0.4, -0.2], [0.75, 1.7]),
    segmento([1.3, -0.2], [2.1, 1.7]),
    ...righe.flatMap(([primo, secondo, y]): Elemento[] => [
      segmento([0, y], [2.4, y]),
      scritta(primo, [0.4 + (0.35 * (y + 0.2)) / 1.9, y], [-0.8, 0.7]),
      scritta(secondo, [1.3 + (0.8 * (y + 0.2)) / 1.9, y], [0.9, 0.7]),
    ]),
  ];
}
