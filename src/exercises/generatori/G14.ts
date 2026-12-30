import testi from '../../../content/it/geometria/G14.json';
import { intero, scegli } from '../../domain/casuale';
import { generatore, num, risultato, testiEsercizi } from '../aiuti';
import { figura, parallelepipedo } from '../figure';

const t = testiEsercizi(testi);

export const GENERATORI_G14 = [
  generatore('G14-scatola', 910, (casuale) => {
    const [a, b, c] = [intero(casuale, 3, 12), intero(casuale, 2, 9), intero(casuale, 2, 9)];
    return {
      testo: t('scatola', { a, b, c }),
      figura: figura(t('scatola.fig', { a, b, c }), parallelepipedo(a, b, c, [`${a} cm`, `${b} cm`, `${c} cm`])),
      risposta: risultato(a * b * c),
      soluzione: t('scatola.sol', { a, b, c, p: a * b, valore: a * b * c }),
    };
  }),
  generatore('G14-spigoli', 935, (casuale) => {
    const [a, b, c] = [intero(casuale, 5, 40), intero(casuale, 5, 30), intero(casuale, 5, 30)];
    if (casuale() < 0.3) return { testo: t('cubo', { a }), risposta: risultato(12 * a), soluzione: t('cubo.sol', { a, valore: 12 * a }) };
    return {
      testo: t('filo', { a, b, c }),
      figura: figura(t('filo.fig', { a, b, c }), parallelepipedo(a, b, c, [`${a} cm`, `${b} cm`, `${c} cm`])),
      risposta: risultato(4 * (a + b + c)),
      soluzione: t('filo.sol', { a, b, c, s: a + b + c, valore: 4 * (a + b + c) }),
    };
  }),
  generatore('G14-litri', 965, (casuale) => {
    const [a, b, c] = [10 * intero(casuale, 3, 10), 10 * intero(casuale, 2, 5), 10 * intero(casuale, 2, 6)];
    return {
      testo: t(scegli(casuale, ['acquario', 'vasca'] as const), { a, b, c }),
      risposta: risultato((a * b * c) / 1000),
      soluzione: t('litri.sol', { a, b, c, v: num(a * b * c), valore: (a * b * c) / 1000 }),
    };
  }),
  generatore('G14-altezza', 990, (casuale) => {
    const [a, b, h] = [intero(casuale, 4, 15), intero(casuale, 3, 12), intero(casuale, 3, 20)];
    return {
      testo: t('altezza', { v: a * b * h, a, b }),
      figura: figura(t('altezza.fig', { v: a * b * h, a, b }), parallelepipedo(a, b, h, [`${a} cm`, `${b} cm`, '?'])),
      risposta: risultato(h),
      soluzione: t('altezza.sol', { v: a * b * h, a, b, p: a * b, valore: h }),
    };
  }),
];
