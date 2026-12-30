import testi from '../../../content/it/geometria/G37.json';
import { intero, scegli } from '../../domain/casuale';
import { generatore, num, risultato, testiEsercizi } from '../aiuti';
import { arco, cerchio, coordinate, figura, piano, poligono, type Punto, puntoCon, scritta, segmento, verso } from '../figure';
import { comeRadicale, conRadice } from './N15';
import { quadrati } from './G31';

const t = testiEsercizi(testi);

export const GENERATORI_G37 = [
  generatore('G37-triangolo-nel-piano', 1950, (casuale) => {
    const [a, u, v]: [Punto, Punto, Punto] = [
      [intero(casuale, -5, 1), intero(casuale, -5, 1)],
      [intero(casuale, 3, 7), intero(casuale, 1, 2)],
      [intero(casuale, 1, 2), intero(casuale, 3, 7)],
    ];
    const [b, c]: [Punto, Punto] = [[a[0] + u[0], a[1] + u[1]], [a[0] + v[0], a[1] + v[1]]];
    // A è in basso a sinistra: il rettangolo intorno arriva fino a B e a C.
    const [l, h] = [u[0], v[1]];
    const [t1, t2, t3] = [(u[0] * u[1]) / 2, ((u[0] - v[0]) * (v[1] - u[1])) / 2, (v[0] * v[1]) / 2];
    const testi = { a: coordinate(a), b: coordinate(b), c: coordinate(c) };
    return {
      testo: t('piano', testi),
      figura: figura(t('piano.fig', testi), piano(-6, 8), { tipo: 'poligono', punti: [a, b, c], pieno: true }, puntoCon('A', a, [-0.8, -0.8]), puntoCon('B', b), puntoCon('C', c)),
      risposta: risultato(l * h - t1 - t2 - t3),
      soluzione: t('piano.sol', { l, h, tutto: l * h, ux: u[0], uy: u[1], vx: v[0], vy: v[1], dx: u[0] - v[0], dy: v[1] - u[1], t1: num(t1), t2: num(t2), t3: num(t3), valore: num(l * h - t1 - t2 - t3) }),
    };
  }),
  generatore('G37-semicirconferenza', 1965, (casuale) => {
    const [a, b, c, k] = quadrati(casuale);
    const [p, q, h] = [a * a * k, b * b * k, a * b * k];
    return {
      testo: t('semicerchio', { r: num((c * c * k) / 2), p }),
      figura: figura(t('semicerchio.fig'), arco([0, 0], 0, 180, 1), poligono([[-1, 0], [1, 0], [-0.28, 0.96]], { vertici: ['A', 'B', 'C'] }), segmento([-0.28, 0], [-0.28, 0.96], true), scritta('H', [-0.28, 0], [0, -0.9])),
      risposta: risultato((c * c * k * h) / 2),
      soluzione: t('semicerchio.sol', { r: num((c * c * k) / 2), d: c * c * k, p, q, h2: num(h * h), h, valore: num((c * c * k * h) / 2) }),
    };
  }),
  generatore('G37-tangenti', 1980, (casuale) => {
    const r = intero(casuale, 2, 40);
    return {
      testo: t('tangenti', { r }),
      figura: figura(t('tangenti.fig', { r }), cerchio(), poligono([[0, 0], verso([0, 0], -60, 1), [2, 0], verso([0, 0], 60, 1)], { vertici: ['O', 'B', 'P', 'A'], retti: [1, 3] })),
      risposta: comeRadicale(conRadice(r * r, 3)),
      soluzione: t('tangenti.sol', { r, d: 2 * r, t: conRadice(r, 3), valore: conRadice(r * r, 3) }),
    };
  }),
  generatore('G37-trapezio-circoscritto', 1995, (casuale) => {
    const [m, n] = scegli(casuale, [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5]] as const);
    const k = 2 * intero(casuale, 1, 5);
    const [maggiore, minore] = [n * n * k, m * m * k];
    const [lato, h, meta] = [(maggiore + minore) / 2, m * n * k, (maggiore - minore) / 2];
    return {
      testo: t('circoscritto', { maggiore, minore }),
      figura: figura(t('circoscritto.fig', { maggiore, minore }), poligono([[0, 0], [4, 0], [2.5, 2], [1.5, 2]], { lati: [`${maggiore} cm`, '', `${minore} cm`] }), { tipo: 'ellisse', centro: [2, 1], rx: 1, ry: 1 }),
      risposta: risultato(h / 2),
      soluzione: t('circoscritto.sol', { maggiore, minore, somma: maggiore + minore, lato, meta, h2: num(h * h), h, valore: h / 2 }),
    };
  }),
];
