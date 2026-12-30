import testi from '../../../content/it/geometria/G10.json';
import { intero } from '../../domain/casuale';
import { generatore, risultato, testiEsercizi } from '../aiuti';
import { angoliVicini, figura, triangolo } from '../figure';

const t = testiEsercizi(testi);

export const GENERATORI_G10 = [
  generatore('G10-angolo-piatto', 820, (casuale) => {
    const a = intero(casuale, 20, 160);
    return {
      testo: t('piatto', { a }),
      figura: figura(t('piatto.fig', { a }), angoliVicini([a, 180 - a], [`${a}°`, '?'])),
      risposta: risultato(180 - a),
      soluzione: t('piatto.sol', { a, valore: 180 - a }),
    };
  }),
  generatore('G10-triangolo', 845, (casuale) => {
    const [a, b] = [intero(casuale, 25, 85), intero(casuale, 25, 80)];
    return {
      testo: t('triangolo', { a, b }),
      figura: figura(t('triangolo.fig', { a, b }), triangolo(a, b, { angoli: [`${a}°`, `${b}°`, '?'] })),
      risposta: risultato(180 - a - b),
      soluzione: t('triangolo.sol', { a, b, s: a + b, valore: 180 - a - b }),
    };
  }),
  generatore('G10-isoscele', 880, (casuale) => {
    const base = intero(casuale, 25, 75);
    const punta = 180 - 2 * base;
    if (casuale() < 0.5) {
      return {
        testo: t('puntaDaBase', { base }),
        figura: figura(t('puntaDaBase.fig', { base }), triangolo(base, base, { angoli: [`${base}°`, '', '?'] })),
        risposta: risultato(punta),
        soluzione: t('puntaDaBase.sol', { base, doppio: 2 * base, valore: punta }),
      };
    }
    return {
      testo: t('baseDaPunta', { punta }),
      figura: figura(t('baseDaPunta.fig', { punta }), triangolo(base, base, { angoli: ['?', '', `${punta}°`] })),
      risposta: risultato(base),
      soluzione: t('baseDaPunta.sol', { punta, doppio: 2 * base, valore: base }),
    };
  }),
  generatore('G10-quadrilatero', 930, (casuale) => {
    const [a, b, c] = [intero(casuale, 65, 120), intero(casuale, 65, 110), intero(casuale, 65, 100)];
    return {
      testo: t('quadrilatero', { a, b, c }),
      risposta: risultato(360 - a - b - c),
      soluzione: t('quadrilatero.sol', { a, b, c, s: a + b + c, valore: 360 - a - b - c }),
    };
  }),
];
