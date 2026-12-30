import testi from '../../../content/it/geometria/G19.json';
import { intero, mescola, scegli } from '../../domain/casuale';
import { generatore, num, risultato, testiEsercizi } from '../aiuti';
import { figura, poligono, rombo, scritta, segmento, trapezio } from '../figure';

const t = testiEsercizi(testi);

export const GENERATORI_G19 = [
  generatore('G19-rombo', 1050, (casuale) => {
    const [d1, d2] = [2 * intero(casuale, 5, 20), intero(casuale, 5, 25)];
    return {
      testo: t('rombo', { d1, d2 }),
      figura: figura(t('rombo.fig', { d1, d2 }), rombo(`${Math.max(d1, d2)} cm`, `${Math.min(d1, d2)} cm`)),
      risposta: risultato((d1 * d2) / 2),
      soluzione: t('rombo.sol', { d1, d2, p: d1 * d2, valore: (d1 * d2) / 2 }),
    };
  }),
  generatore('G19-altezza-trapezio', 1150, (casuale) => {
    const [b, c, h] = [intero(casuale, 10, 25), intero(casuale, 4, 9), 2 * intero(casuale, 2, 10)];
    const area = ((b + c) * h) / 2;
    return {
      testo: t('trapezio', { b, c, area }),
      figura: figura(t('trapezio.fig', { b, c, area }), trapezio({ lati: [`${b} cm`, '', `${c} cm`] }, '?')),
      risposta: risultato(h),
      soluzione: t('trapezio.sol', { b, c, area, s: b + c, doppia: 2 * area, valore: h }),
    };
  }),
  generatore('G19-perimetro-e-multiplo', 1250, (casuale) => {
    const [h, k] = [intero(casuale, 3, 15), intero(casuale, 2, 5)];
    const p = 2 * h * (k + 1);
    return {
      testo: t('multiplo', { p, k }),
      risposta: risultato(k * h * h),
      soluzione: t('multiplo.sol', { p, k, meta: p / 2, parti: k + 1, h, b: k * h, valore: k * h * h }),
    };
  }),
  generatore('G19-ipotenusa', 1350, (casuale) => {
    const [a, b, c] = scegli(casuale, [[3, 4, 5], [7, 24, 25]] as const);
    const k = intero(casuale, 1, c === 5 ? 24 : 6);
    const [x, y] = mescola(casuale, [a * k, b * k]) as [number, number];
    const h = (x * y) / (c * k);
    return {
      testo: t('ipotenusa', { x, y, c: c * k }),
      figura: figura(t('ipotenusa.fig', { x, y, c: c * k }), poligono([[0, 0], [2.5, 0], [0.9, 1.2]], { lati: [`${c * k} cm`, `${x} cm`, `${y} cm`], retti: [2] }), segmento([0.9, 0], [0.9, 1.2], true), scritta('?', [0.9, 0.45], [0.9, 0])),
      risposta: risultato(h),
      soluzione: t('ipotenusa.sol', { x, y, c: c * k, p: num(x * y), valore: num(h) }),
    };
  }),
  generatore('G19-viale', 1450, (casuale) => {
    const [b, h, l] = [intero(casuale, 15, 40), intero(casuale, 10, 30), intero(casuale, 1, 3)];
    const area = b * h - (b - l) * (h - l);
    return {
      testo: t('viale', { b, h, l }),
      figura: figura(t('viale.fig', { b, h, l }), poligono([[0, 0], [2, 0], [2, 1.4], [0, 1.4]], { lati: [`${b} m`, `${h} m`] }), poligono([[0.9, 0], [1.1, 0], [1.1, 1.4], [0.9, 1.4]]), poligono([[0, 0.6], [2, 0.6], [2, 0.8], [0, 0.8]])),
      risposta: risultato(area),
      soluzione: t('viale.sol', { b, h, l, uno: b * l, due: h * l, inc: l * l, valore: area }),
    };
  }),
];
