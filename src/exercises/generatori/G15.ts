import testi from '../../../content/it/geometria/G15.json';
import { intero } from '../../domain/casuale';
import { generatore, num, risultato, testiEsercizi } from '../aiuti';
import { figura, poligono, rettangolo, scritta, sposta } from '../figure';

const t = testiEsercizi(testi);

export const GENERATORI_G15 = [
  generatore('G15-recinzione', 950, (casuale) => {
    const [b, h, p] = [intero(casuale, 12, 40), intero(casuale, 8, 25), intero(casuale, 4, 15)];
    const per = 2 * (b + h);
    return {
      testo: t('recinzione', { b, h, p }),
      risposta: risultato(per * p),
      soluzione: t('recinzione.sol', { b, h, p, per, valore: per * p }),
    };
  }),
  generatore('G15-stesso-perimetro', 965, (casuale) => {
    const [l, d] = [intero(casuale, 8, 30), intero(casuale, 1, 6)];
    const [b, h] = [l + d, l - d];
    return {
      testo: t('confronto', { l, b }),
      figura: figura(t('confronto.fig', { l, b }), rettangolo(1, 1, { lati: [`${l} m`] }), sposta(rettangolo(1.6, 0.8, { lati: [`${b} m`, '?'] }), 1.8, 0, 0.72)),
      risposta: risultato(d * d),
      soluzione: t('confronto.sol', { l, b, h, p: 4 * l, s: 2 * l, a1: l * l, a2: b * h, valore: d * d }),
    };
  }),
  generatore('G15-cornice', 980, (casuale) => {
    const [b, h, c] = [10 * intero(casuale, 3, 9), 10 * intero(casuale, 2, 6), intero(casuale, 2, 5)];
    const [be, he] = [b + 2 * c, h + 2 * c];
    return {
      testo: t('cornice', { b, h, c }),
      figura: figura(t('cornice.fig', { b, h, c }), poligono([[0, 0], [1.9, 0], [1.9, 1.3], [0, 1.3]]), poligono([[0.2, 0.2], [1.7, 0.2], [1.7, 1.1], [0.2, 1.1]]), scritta(`${b} cm`, [0.95, 0.2], [0, 1]), scritta(`${h} cm`, [0.2, 0.65], [0.6, 0]), scritta(`${c} cm`, [1.9, 0.1], [0.8, 0])),
      risposta: risultato(be * he - b * h),
      soluzione: t('cornice.sol', { b, h, c, be, he, grande: num(be * he), dentro: num(b * h), valore: be * he - b * h }),
    };
  }),
  generatore('G15-vernice', 995, (casuale) => {
    const [a, b, h] = [intero(casuale, 3, 7), intero(casuale, 3, 6), 3];
    const porta = intero(casuale, 2, 6);
    const muri = 2 * (a + b) * h;
    return {
      testo: t('vernice', { a, b, h, porta, resa: 2 }),
      risposta: risultato((muri - porta) / 2),
      soluzione: t('vernice.sol', { a, b, h, porta, giro: 2 * (a + b), muri, netto: muri - porta, resa: 2, valore: num((muri - porta) / 2) }),
    };
  }),
];
