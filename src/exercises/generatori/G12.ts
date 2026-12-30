import testi from '../../../content/it/geometria/G12.json';
import { type Casuale, intero } from '../../domain/casuale';
import { generatore, risultato, testiEsercizi } from '../aiuti';
import { angoloRetto, type Elemento, figura, parallelogramma, poligono, scritta, segmento, trapezio, triangolo } from '../figure';

const t = testiEsercizi(testi);

export const GENERATORI_G12 = [
  generatore('G12-triangolo', 910, (casuale) => {
    const [b, h] = pari(casuale);
    return {
      testo: t('triangolo', { b, h }),
      figura: figura(t('triangolo.fig', { b, h }), triangolo(55, 40, { lati: [`${b} cm`] }), altezzaDi(55, 40, `${h} cm`)),
      risposta: risultato((b * h) / 2),
      soluzione: t('triangolo.sol', { b, h, p: b * h, valore: (b * h) / 2 }),
    };
  }),
  generatore('G12-parallelogramma', 930, (casuale) => {
    const [b, h] = [intero(casuale, 8, 30), intero(casuale, 4, 20)];
    const l = h + intero(casuale, 1, 6);
    return {
      testo: t('parallelogramma', { b, h, l }),
      figura: figura(t('parallelogramma.fig', { b, h, l }), parallelogramma({ lati: [`${b} cm`, `${l} cm`] }, `${h} cm`)),
      risposta: risultato(b * h),
      soluzione: t('parallelogramma.sol', { b, h, l, valore: b * h }),
    };
  }),
  generatore('G12-trapezio', 955, (casuale) => {
    const [b, c, h] = [intero(casuale, 10, 25), intero(casuale, 4, 9), 2 * intero(casuale, 2, 9)];
    return {
      testo: t('trapezio', { b, c, h }),
      figura: figura(t('trapezio.fig', { b, c, h }), trapezio({ lati: [`${b} cm`, '', `${c} cm`] }, `${h} cm`)),
      risposta: risultato(((b + c) * h) / 2),
      soluzione: t('trapezio.sol', { b, c, h, s: b + c, p: (b + c) * h, valore: ((b + c) * h) / 2 }),
    };
  }),
  generatore('G12-altezza', 975, (casuale) => {
    const [b, h] = pari(casuale);
    return {
      testo: t('altezza', { area: (b * h) / 2, b }),
      risposta: risultato(h),
      soluzione: t('altezza.sol', { area: (b * h) / 2, b, p: b * h, valore: h }),
    };
  }),
  generatore('G12-casa', 990, (casuale) => {
    const [b, h, k] = [2 * intero(casuale, 3, 8), intero(casuale, 3, 9), intero(casuale, 2, 5)];
    return {
      testo: t('casa', { b, h, k }),
      figura: figura(t('casa.fig', { b, h, k }), poligono([[0, 0], [1.6, 0], [1.6, 1], [0.8, 1.6], [0, 1]], { lati: [`${b} m`, `${h} m`] }), segmento([0, 1], [1.6, 1], true), segmento([0.8, 1], [0.8, 1.6], true), scritta(`${k} m`, [0.8, 1.22], [0.8, 0])),
      risposta: risultato(b * h + (b * k) / 2),
      soluzione: t('casa.sol', { b, h, k, r: b * h, tr: (b * k) / 2, valore: b * h + (b * k) / 2 }),
    };
  }),
];

/** Base e altezza con prodotto pari, così l'area del triangolo è un intero. */
function pari(casuale: Casuale): [b: number, h: number] {
  const [a, b] = [2 * intero(casuale, 3, 15), intero(casuale, 5, 20)];
  return casuale() < 0.5 ? [a, b] : [b, a];
}

/** Altezza tratteggiata del triangolo disegnato con gli stessi angoli alla base. */
function altezzaDi(angoloA: number, angoloB: number, testo: string): Elemento[] {
  const [a, b] = [angoloA, angoloB].map((g) => Math.tan((g * Math.PI) / 180)) as [number, number];
  const x = b / (a + b);
  return [segmento([x, 0], [x, x * a], true), angoloRetto([x, 0], [1, 0], [x, 1], 0.06), scritta(testo, [x, x * a * 0.4], [0.8, 0])];
}
