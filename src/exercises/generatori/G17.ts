import testi from '../../../content/it/geometria/G17.json';
import { intero } from '../../domain/casuale';
import { generatore, risultato, testiEsercizi } from '../aiuti';
import { arco, figura, scritta, segmento, triangolo } from '../figure';

const t = testiEsercizi(testi);

export const GENERATORI_G17 = [
  generatore('G17-esterno', 1040, (casuale) => {
    const [a, b] = [intero(casuale, 30, 75), intero(casuale, 35, 80)];
    const c = 180 - a - b;
    return {
      testo: t('esterno', { a, b }),
      figura: figura(t('esterno.fig', { a, b }), triangolo(a, c, { angoli: [`${a}°`, '', `${b}°`], vertici: ['A', 'C', 'B'] }), segmento([1, 0], [1.45, 0]), arco([1, 0], 0, 180 - c, 0.1), scritta('?', [1, 0], [1.6, 1.4])),
      risposta: risultato(a + b),
      soluzione: t('esterno.sol', { a, b, c, valore: a + b }),
    };
  }),
  generatore('G17-terzo-lato', 1150, (casuale) => {
    const a = intero(casuale, 4, 20);
    const b = a + intero(casuale, 1, 12);
    const massimo = casuale() < 0.5;
    return {
      testo: t(massimo ? 'latoMassimo' : 'latoMinimo', { a, b }),
      risposta: risultato(massimo ? a + b - 1 : b - a + 1),
      soluzione: t(massimo ? 'latoMassimo.sol' : 'latoMinimo.sol', { a, b, limite: massimo ? a + b : b - a, valore: massimo ? a + b - 1 : b - a + 1 }),
    };
  }),
  generatore('G17-isoscele', 1240, (casuale) => {
    const base = intero(casuale, 25, 80);
    return {
      testo: t('isoscele', { e: 180 - base }),
      figura: figura(t('isoscele.fig', { e: 180 - base }), triangolo(base, base, { angoli: ['', '', '?'] }), segmento([1, 0], [1.45, 0]), arco([1, 0], 0, 180 - base, 0.1), scritta(`${180 - base}°`, [1, 0], [1.8, 1.4])),
      risposta: risultato(180 - 2 * base),
      soluzione: t('isoscele.sol', { e: 180 - base, base, doppio: 2 * base, valore: 180 - 2 * base }),
    };
  }),
  generatore('G17-angoli-legati', 1350, (casuale) => {
    // Gli angoli sono a, k volte a, e il terzo più grande di d rispetto al primo.
    const k = intero(casuale, 2, 4);
    const a = intero(casuale, 15, Math.floor(170 / (k + 2)));
    const d = 180 - (k + 2) * a;
    return {
      testo: t('legati', { k, d }),
      risposta: risultato(a),
      soluzione: t('legati.sol', { k, d, parti: k + 2, resto: 180 - d, valore: a }),
    };
  }),
  generatore('G17-bisettrici', 1450, (casuale) => {
    const [a, b] = [2 * intero(casuale, 15, 40), 2 * intero(casuale, 15, 40)];
    return {
      testo: t('bisettrici', { a, b }),
      figura: figura(t('bisettrici.fig', { a, b }), triangolo(a, b, { vertici: ['A', 'B', 'C'] }), triangolo(a / 2, b / 2, { angoli: ['', '', '?'] })),
      risposta: risultato(180 - a / 2 - b / 2),
      soluzione: t('bisettrici.sol', { a, b, ma: a / 2, mb: b / 2, valore: 180 - a / 2 - b / 2 }),
    };
  }),
];
