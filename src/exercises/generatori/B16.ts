import testi from '../../../content/it/numeri/B16.json';
import { type Casuale, intero, scegli } from '../../domain/casuale';
import { daA, generatore, mcdInteri, risultato, testiEsercizi } from '../aiuti';
import { fraz } from './N04';

const t = testiEsercizi(testi);

export const GENERATORI_B16 = [
  generatore('B16-di-una-quantita', 820, (casuale) => {
    const [a, b, parte] = dati(casuale);
    return {
      testo: t(scegli(casuale, ['farina', 'strada', 'soldi'] as const), { f: fraz(a, b), n: b * parte }),
      risposta: risultato(a * parte),
      soluzione: t('quantita.sol', { a, b, n: b * parte, parte, valore: a * parte }),
    };
  }),
  generatore('B16-quante-parti', 835, (casuale) => {
    const [b, k] = [intero(casuale, 2, 10), intero(casuale, 2, 9)];
    return {
      testo: t('quanteParti', { k, f: fraz(1, b) }),
      risposta: risultato(b * k),
      soluzione: t('quanteParti.sol', { b, k, valore: b * k }),
    };
  }),
  // Le frazioni sono due: indovinando si vince una volta su due.
  generatore(
    'B16-confronto',
    850,
    (casuale) => {
      const stessoSotto = casuale() < 0.4;
      const [m, n] = [intero(casuale, 3, 6), intero(casuale, 7, 12)];
      const c = stessoSotto ? intero(casuale, n + 1, 15) : intero(casuale, 1, m - 1);
      const [grande, piccola] = stessoSotto ? [fraz(n, c), fraz(m, c)] : [fraz(c, m), fraz(c, n)];
      const [f1, f2] = casuale() < 0.5 ? [grande, piccola] : [piccola, grande];
      return {
        testo: t('confronto', { f1, f2 }),
        risposta: { modo: 'equivalente', valore: grande },
        soluzione: t(stessoSotto ? 'stessoSotto.sol' : 'stessoSopra.sol', { grande, piccola }),
      };
    },
    false,
  ),
  generatore('B16-gli-altri', 865, (casuale) => {
    const [a, b, parte] = dati(casuale);
    return {
      testo: t('altri', { n: b * parte, f: fraz(a, b) }),
      risposta: risultato((b - a) * parte),
      soluzione: t('altri.sol', { a, b, n: b * parte, parte, presi: a * parte, valore: (b - a) * parte }),
    };
  }),
  generatore('B16-due-spese', 890, (casuale) => {
    const [a, b, parte] = dati(casuale);
    const resto = (b - a) * parte;
    const c = intero(casuale, 1, resto - 1);
    return {
      testo: t('dueSpese', { n: b * parte, f: fraz(a, b), c }),
      risposta: risultato(resto - c),
      soluzione: t('dueSpese.sol', { a, b, n: b * parte, parte, spesi: a * parte, resto, c, valore: resto - c }),
    };
  }),
  generatore('B16-al-contrario', 945, (casuale) => {
    const [a, b, parte] = dati(casuale);
    return {
      testo: t('contrario', { f: fraz(a, b), p: a * parte }),
      risposta: risultato(b * parte),
      soluzione: t('contrario.sol', { a, b, p: a * parte, parte, valore: b * parte }),
    };
  }),
];

/** Frazione propria ridotta e valore di una parte. */
function dati(casuale: Casuale): [a: number, b: number, parte: number] {
  const b = intero(casuale, 3, 10);
  const a = scegli(casuale, daA(2, b - 1).filter((n) => mcdInteri(n, b) === 1));
  return [a, b, intero(casuale, 3, 15)];
}
