import testi from '../../../content/it/geometria/G09.json';
import { intero, scegli } from '../../domain/casuale';
import { daA, generatore, risultato, testiEsercizi } from '../aiuti';
import { figura, griglia, poligono, type Punto, rettangolo } from '../figure';

const t = testiEsercizi(testi);

export const GENERATORI_G09 = [
  generatore('G09-quadretti', 815, (casuale) => {
    const [b, h] = [intero(casuale, 4, 12), intero(casuale, 3, 9)];
    return {
      testo: t('quadretti', { b, h }),
      figura: figura(t('quadretti.fig', { b, h }), griglia(b, h, daA(0, b - 1).flatMap((x) => daA(0, h - 1).map((y): Punto => [x, y])))),
      risposta: risultato(b * h),
      soluzione: t('quadretti.sol', { b, h, valore: b * h }),
    };
  }),
  generatore('G09-area', 835, (casuale) => {
    const [b, h] = [intero(casuale, 12, 40), intero(casuale, 5, 25)];
    if (casuale() < 0.3) return { testo: t('quadrato', { b }), risposta: risultato(b * b), soluzione: t('quadrato.sol', { b, valore: b * b }) };
    return {
      testo: t('rettangolo', { b, h }),
      figura: figura(t('rettangolo.fig', { b, h }), rettangolo(b, h, { lati: [`${b} m`, `${h} m`] })),
      risposta: risultato(b * h),
      soluzione: t('rettangolo.sol', { b, h, valore: b * h }),
    };
  }),
  generatore('G09-lato', 865, (casuale) => {
    const [b, h] = [intero(casuale, 6, 25), intero(casuale, 4, 20)];
    return {
      testo: t('lato', { area: b * h, b }),
      figura: figura(t('lato.fig', { b, area: b * h }), rettangolo(b, h, { lati: [`${b} m`, '?'] })),
      risposta: risultato(h),
      soluzione: t('lato.sol', { area: b * h, b, valore: h }),
    };
  }),
  generatore('G09-figura-a-elle', 890, (casuale) => {
    const [b, h] = [intero(casuale, 8, 20), intero(casuale, 8, 18)];
    const [c, k] = [intero(casuale, 2, b - 3), intero(casuale, 2, h - 3)];
    const forma: Punto[] = [[0, 0], [1.6, 0], [1.6, 0.6], [0.8, 0.6], [0.8, 1.2], [0, 1.2]];
    return {
      testo: t('elle', { b, h, c, k }),
      figura: figura(t('elle.fig', { b, h, c, k }), poligono(forma, { lati: [`${b} m`, '', `${c} m`, `${k} m`, '', `${h} m`] }), { tipo: 'linea', punti: [[1.6, 0.6], [1.6, 1.2], [0.8, 1.2]], tratteggio: true }),
      risposta: risultato(b * h - c * k),
      soluzione: t('elle.sol', { b, h, c, k, tot: b * h, via: c * k, valore: b * h - c * k }),
    };
  }),
  generatore('G09-piastrelle', 950, (casuale) => {
    const [l, a, b] = [scegli(casuale, [20, 25, 50]), intero(casuale, 2, 6), intero(casuale, 2, 5)];
    const [n, m] = [(100 * a) / l, (100 * b) / l];
    return {
      testo: t('piastrelle', { a, b, l }),
      risposta: risultato(n * m),
      soluzione: t('piastrelle.sol', { a, b, l, ca: 100 * a, cb: 100 * b, n, m, valore: n * m }),
    };
  }),
];
