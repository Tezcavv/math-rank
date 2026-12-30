import testi from '../../../content/it/geometria/G25.json';
import { intero } from '../../domain/casuale';
import { conPi, generatore, num, piGreco, risultato, testiEsercizi } from '../aiuti';
import { cono, figura, piramide, sfera } from '../figure';
import { terna } from './G20';

const t = testiEsercizi(testi);

export const GENERATORI_G25 = [
  generatore('G25-piramide', 1150, (casuale) => {
    const [l, h] = [intero(casuale, 3, 15), 3 * intero(casuale, 2, 8)];
    return {
      testo: t('piramide', { l, h }),
      figura: figura(t('piramide.fig', { l, h }), piramide(`${l} cm`, `${h} cm`)),
      risposta: risultato((l * l * h) / 3),
      soluzione: t('piramide.sol', { l, h, base: l * l, p: num(l * l * h), valore: num((l * l * h) / 3) }),
    };
  }),
  generatore('G25-cono', 1240, (casuale) => {
    const [r, h] = [intero(casuale, 2, 12), 3 * intero(casuale, 2, 8)];
    return {
      testo: t('cono', { r, h }),
      figura: figura(t('cono.fig', { r, h }), cono(`${r} cm`, `${h} cm`)),
      risposta: conPi((r * r * h) / 3),
      soluzione: t('cono.sol', { r, h, base: r * r, p: piGreco(r * r * h), valore: piGreco((r * r * h) / 3) }),
    };
  }),
  generatore('G25-sfera', 1340, (casuale) => {
    const superficie = casuale() < 0.5;
    const r = superficie ? intero(casuale, 2, 25) : 3 * intero(casuale, 1, 8);
    return {
      testo: t(superficie ? 'superficieSfera' : 'sfera', { r }),
      figura: figura(t('sfera.fig', { r }), sfera(`${r} cm`)),
      risposta: conPi(superficie ? 4 * r * r : (4 * r ** 3) / 3),
      soluzione: t(superficie ? 'superficieSfera.sol' : 'sfera.sol', { r, r2: r * r, r3: num(r ** 3), p: num(4 * r ** 3), valore: piGreco(superficie ? 4 * r * r : (4 * r ** 3) / 3) }),
    };
  }),
  generatore('G25-apotema', 1440, (casuale) => {
    const [a, h, c] = terna(casuale, 6);
    if (casuale() < 0.5) {
      return {
        testo: t('laterale', { l: 2 * a, h }),
        figura: figura(t('piramide.fig', { l: 2 * a, h }), piramide(`${2 * a} cm`, `${h} cm`, '?')),
        risposta: risultato(4 * a * c),
        soluzione: t('laterale.sol', { l: 2 * a, h, a, s: c * c, c, faccia: a * c, valore: num(4 * a * c) }),
      };
    }
    return {
      testo: t('lateraleCono', { r: a, h }),
      figura: figura(t('cono.fig', { r: a, h }), cono(`${a} cm`, `${h} cm`, '?')),
      risposta: conPi(a * c),
      soluzione: t('lateraleCono.sol', { r: a, h, s: c * c, c, valore: a * c }),
    };
  }),
];
