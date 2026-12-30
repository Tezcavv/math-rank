import testi from '../../../content/it/geometria/G20.json';
import { type Casuale, intero, scegli } from '../../domain/casuale';
import { generatore, risultato, testiEsercizi } from '../aiuti';
import { angoloRetto, figura, poligono, segmento, triangoloRettangolo } from '../figure';

const t = testiEsercizi(testi);

export const GENERATORI_G20 = [
  generatore('G20-ipotenusa', 1060, (casuale) => {
    const [a, b, c] = terna(casuale);
    return {
      testo: t('ipotenusa', { a, b }),
      figura: figura(t('ipotenusa.fig', { a, b }), triangoloRettangolo(a, b, { lati: [`${a} cm`, '?', `${b} cm`] })),
      risposta: risultato(c),
      soluzione: t('ipotenusa.sol', { a, b, a2: a * a, b2: b * b, s: c * c, valore: c }),
    };
  }),
  generatore('G20-cateto', 1160, (casuale) => {
    const [a, b, c] = terna(casuale);
    return {
      testo: t('cateto', { a, c }),
      figura: figura(t('cateto.fig', { a, c }), triangoloRettangolo(a, b, { lati: [`${a} cm`, `${c} cm`, '?'] })),
      risposta: risultato(b),
      soluzione: t('cateto.sol', { a, c, a2: a * a, c2: c * c, d: b * b, valore: b }),
    };
  }),
  generatore('G20-nella-realta', 1240, (casuale) => {
    const [a, b, c] = terna(casuale);
    const tipo = scegli(casuale, ['scala', 'parco', 'schermo'] as const);
    if (tipo === 'scala') return { testo: t('scala', { c, a }), risposta: risultato(b), soluzione: t('cateto.sol', { a, c, a2: a * a, c2: c * c, d: b * b, valore: b }) };
    const valore = tipo === 'parco' ? a + b - c : c;
    return {
      testo: t(tipo, { a, b }),
      risposta: risultato(valore),
      soluzione: t(tipo === 'parco' ? 'parco.sol' : 'ipotenusa.sol', { a, b, c, a2: a * a, b2: b * b, s: tipo === 'parco' ? a + b : c * c, s2: c * c, valore }),
    };
  }),
  generatore('G20-isoscele', 1350, (casuale) => {
    const [a, h, c] = terna(casuale);
    return {
      testo: t('isoscele', { c, base: 2 * a }),
      figura: figura(t('isoscele.fig', { c, base: 2 * a }), poligono([[0, 0], [1.6, 0], [0.8, 1.2]], { lati: [`${2 * a} cm`, `${c} cm`, `${c} cm`] }), segmento([0.8, 0], [0.8, 1.2], true), angoloRetto([0.8, 0], [1, 0], [0.8, 1], 0.1)),
      risposta: risultato(a * h),
      soluzione: t('isoscele.sol', { c, base: 2 * a, a, a2: a * a, c2: c * c, d: h * h, h, valore: a * h }),
    };
  }),
  generatore('G20-trapezio', 1450, (casuale) => {
    const [a, h, c] = terna(casuale);
    const minore = intero(casuale, 5, 20);
    const maggiore = minore + a;
    return {
      testo: t('trapezio', { maggiore, minore, h }),
      figura: figura(t('trapezio.fig', { maggiore, minore, h }), poligono([[0, 0], [2, 0], [1.2, 1.1], [0, 1.1]], { lati: [`${maggiore} cm`, '', `${minore} cm`, `${h} cm`], retti: [0, 3] }), segmento([1.2, 0], [1.2, 1.1], true)),
      risposta: risultato(maggiore + minore + h + c),
      soluzione: t('trapezio.sol', { maggiore, minore, h, a, a2: a * a, h2: h * h, s: c * c, c, valore: maggiore + minore + h + c }),
    };
  }),
];

/** Cateti e ipotenusa interi, in un ordine a caso. */
export function terna(casuale: Casuale, massimo = 8): [a: number, b: number, c: number] {
  const [a, b, c] = scegli(casuale, [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29]] as const);
  const k = intero(casuale, 1, Math.max(1, Math.floor((massimo * 5) / c)));
  return casuale() < 0.5 ? [a * k, b * k, c * k] : [b * k, a * k, c * k];
}
