import testi from '../../../content/it/funzioni/F12.json';
import { type Casuale, intero, scegli } from '../../domain/casuale';
import { conSegno, daA, generatore, testiEsercizi } from '../aiuti';
import { coordinate, figura, piano, type Punto } from '../figure';
import { disequazione } from './A09';
import { soluzioniDi } from './A12';

const t = testiEsercizi(testi);

const NOMI = ['f', 'g', 'h', 'p', 'q', 's'];

const altezza = (punti: Punto[], x: number): number => {
  const i = punti.findIndex(([px], n) => n > 0 && x <= px);
  const [[x0, y0], [x1, y1]] = [punti[i - 1]!, punti[i]!];
  return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
};

export const GENERATORI_F12 = [
  generatore('F12-punto-di-massimo', 1540, (casuale) => {
    const { testi, figura, alto, basso } = zigzag(casuale);
    const massimo = casuale() < 0.5;
    const [x, y] = massimo ? alto : basso;
    return {
      testo: `${t('base', testi)} ${t(massimo ? 'massimo' : 'minimo')}`,
      figura,
      risposta: { modo: 'coppia', valori: [String(x), String(y)], incognite: ['x', 'y'] },
      soluzione: t(massimo ? 'massimo.sol' : 'minimo.sol', { x, y }),
    };
  }),
  generatore('F12-zeri', 1640, (casuale) => {
    const { testi, figura, zeri } = zigzag(casuale);
    return {
      testo: `${t('base', testi)} ${t('zeri')}`,
      figura,
      risposta: soluzioniDi(...zeri.map(String)),
      soluzione: t('zeri.sol', { zeri: zeri.map((x) => `$x = ${x}$`).join(', ') }),
    };
  }),
  generatore('F12-dove-cresce', 1740, (casuale) => {
    const { testi, figura, alto, basso } = zigzag(casuale);
    const sale = basso[0] < alto[0];
    const [a, b] = sale ? [basso[0], alto[0]] : [alto[0], basso[0]];
    return {
      testo: `${t('base', testi)} ${t(sale ? 'cresce' : 'decresce')}`,
      figura,
      risposta: { modo: 'coppia', valori: [String(a), String(b)], incognite: ['a', 'b'] },
      soluzione: t(sale ? 'cresce.sol' : 'decresce.sol', { a, b }),
    };
  }),
  generatore('F12-segno', 1840, (casuale) => {
    const { testi, figura, insu, da, a } = tetto(casuale, 0);
    return {
      testo: `${t('base', testi)} ${t(insu ? 'positiva' : 'negativa')}`,
      figura,
      risposta: disequazione(`${da} < x < ${a}`),
      soluzione: t(insu ? 'positiva.sol' : 'negativa.sol', { a: da, b: a }),
    };
  }),
  generatore('F12-disequazione', 1930, (casuale) => {
    const k = conSegno(casuale, 1, 2);
    const { testi, figura, insu, da, a } = tetto(casuale, k);
    return {
      testo: `${t('base', testi)} ${t(insu ? 'maggiore' : 'minore', { k })}`,
      figura,
      risposta: disequazione(`${da} \\le x \\le ${a}`),
      soluzione: t(insu ? 'maggiore.sol' : 'minore.sol', { k, a: da, b: a }),
    };
  }),
];

/** Grafico a tratti dritti tra i punti dati. */
function disegna(casuale: Casuale, punti: Punto[]) {
  return {
    testi: { nome: scegli(casuale, NOMI), da: punti[0]![0], a: punti.at(-1)![0] },
    figura: figura(t('fig', { punti: punti.map(coordinate).join(', ') }), piano(-6, 6), { tipo: 'linea', punti }),
  };
}

/** Sale e scende sempre di 1 ogni quadretto, con un massimo e un minimo interni. */
function zigzag(casuale: Casuale) {
  for (;;) {
    const [x0, x1, x2, x3] = [-intero(casuale, 4, 6), -intero(casuale, 1, 3), intero(casuale, 0, 3), intero(casuale, 4, 6)] as [number, number, number, number];
    const verso = scegli(casuale, [1, -1]);
    const y1 = verso * intero(casuale, 1, 4);
    const [y0, y2] = [y1 - verso * (x1 - x0), y1 - verso * (x2 - x1)];
    const y3 = y2 + verso * (x3 - x2);
    const punti: Punto[] = [[x0, y0], [x1, y1], [x2, y2], [x3, y3]];
    // Il massimo e il minimo devono essere quelli interni, e ci devono essere almeno due zeri.
    if ([y0, y3].some((y) => (y - y1) * verso >= 0 || (y - y2) * verso <= 0) || [y0, y3].some((y) => Math.abs(y) > 6)) continue;
    const zeri = daA(x0, x3).filter((x) => altezza(punti, x) === 0);
    if (zeri.length < 2) continue;
    const [primo, secondo]: [Punto, Punto] = [[x1, y1], [x2, y2]];
    return { ...disegna(casuale, punti), zeri, alto: verso > 0 ? primo : secondo, basso: verso > 0 ? secondo : primo };
  }
}

/** Una punta sola, in su o in giù, che attraversa l'altezza k in da e in a. */
function tetto(casuale: Casuale, k: number) {
  for (;;) {
    const [insu, cima, meta] = [casuale() < 0.5, intero(casuale, -2, 2), intero(casuale, 1, 4)];
    const verso = insu ? 1 : -1;
    const y = (x: number) => k + verso * (meta - Math.abs(x - cima));
    const [x0, x1] = [-intero(casuale, 4, 6), intero(casuale, 4, 6)];
    const punti: Punto[] = [[x0, y(x0)], [cima, y(cima)], [x1, y(x1)]];
    if (cima - meta <= x0 || cima + meta >= x1 || punti.some(([, v]) => Math.abs(v) > 6)) continue;
    return { ...disegna(casuale, punti), insu, da: cima - meta, a: cima + meta };
  }
}
