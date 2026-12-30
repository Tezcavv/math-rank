import testi from '../../../content/it/geometria/G03.json';
import { intero, scegli } from '../../domain/casuale';
import { generatore, risultato, testiEsercizi } from '../aiuti';
import { figura, righello, scritta, segmento } from '../figure';

const t = testiEsercizi(testi);

export const GENERATORI_G03 = [
  generatore('G03-righello', 535, (casuale) => {
    const da = intero(casuale, 1, 9);
    const a = da + intero(casuale, 3, 10);
    return {
      testo: t('righello', { da, a }),
      figura: figura(t('righello.fig', { da, a }), righello(20, da, a)),
      risposta: risultato(a - da),
      soluzione: t('righello.sol', { da, a, valore: a - da }),
    };
  }),
  generatore('G03-unisci', 555, (casuale) => {
    const [a, b] = [intero(casuale, 5, 11), intero(casuale, 3, 9)];
    return { testo: t(scegli(casuale, ['nastri', 'tavolette'] as const), { a, b }), risposta: risultato(a + b), soluzione: t('unisci.sol', { a, b, valore: a + b }) };
  }),
  generatore('G03-terzo-pezzo', 585, (casuale) => {
    const [a, b, c] = [intero(casuale, 2, 7), intero(casuale, 2, 7), intero(casuale, 2, 6)];
    const tot = a + b + c;
    return {
      testo: t('pezzi', { tot, a, b }),
      figura: figura(t('pezzi.fig', { tot, a, b }), segmento([0, 0], [tot, 0]), [0, a, a + b, tot].map((x) => segmento([x, -0.3], [x, 0.3])), scritta(`${a} cm`, [a / 2, 0], [0, 1]), scritta(`${b} cm`, [a + b / 2, 0], [0, 1]), scritta('?', [a + b + c / 2, 0], [0, 1])),
      risposta: risultato(c),
      soluzione: t('pezzi.sol', { tot, a, b, s: a + b, valore: c }),
    };
  }),
  generatore('G03-ripeti', 650, (casuale) => {
    const [n, l] = [intero(casuale, 2, 9), intero(casuale, 3, 10)];
    return { testo: t('ripeti', { n, l }), risposta: risultato(n * l), soluzione: t('ripeti.sol', { n, l, valore: n * l }) };
  }),
];
