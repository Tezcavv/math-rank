import testi from '../../../content/it/geometria/G02.json';
import { intero } from '../../domain/casuale';
import { generatore, risultato, testiEsercizi } from '../aiuti';
import { figura, percorso } from '../figure';

const t = testiEsercizi(testi);

export const GENERATORI_G02 = [
  generatore('G02-passi', 530, (casuale) => {
    const [a, b] = [intero(casuale, 2, 9), intero(casuale, 2, 7)];
    return {
      testo: t('passi', { a, b }),
      figura: figura(t('passi.fig', { a, b }), percorso([[0, 0], [a, 0], [a, b]], a + 1, b + 1)),
      risposta: risultato(a + b),
      soluzione: t('passi.sol', { a, b, valore: a + b }),
    };
  }),
  generatore('G02-ritorno', 555, (casuale) => {
    const a = intero(casuale, 5, 14);
    const b = intero(casuale, 2, a - 2);
    return { testo: t('ritorno', { a, b }), risposta: risultato(a - b), soluzione: t('ritorno.sol', { a, b, valore: a - b }) };
  }),
  generatore('G02-piu-corto', 590, (casuale) => {
    const [a, b, giro] = [intero(casuale, 2, 7), intero(casuale, 2, 5), intero(casuale, 1, 3)];
    // Si allunga verso l'alto e poi si torna indietro: due passi in più per ogni quadretto.
    const lungo = a + b + 2 * giro;
    return {
      testo: t('corto', { a, b, lungo }),
      figura: figura(t('corto.fig', { a, b, lungo }), percorso([[0, 0], [0, b + giro], [a, b + giro], [a, b]], a + 1, b + giro + 1)),
      risposta: risultato(2 * giro),
      soluzione: t('corto.sol', { a, b, lungo, minimo: a + b, valore: 2 * giro }),
    };
  }),
  generatore('G02-tre-tratti', 650, (casuale) => {
    const [a, b] = [intero(casuale, 5, 12), intero(casuale, 2, 7)];
    const c = intero(casuale, 1, a - 2);
    return {
      testo: t('tratti', { a, b, c }),
      figura: figura(t('tratti.fig', { a, b, c }), percorso([[0, 0], [a, 0], [a, b], [a - c, b]], a + 1, b + 1)),
      risposta: risultato(a - c + b),
      soluzione: t('tratti.sol', { a, b, c, d: a - c, valore: a - c + b }),
    };
  }),
];
