import testi from '../../../content/it/algebra/C02.json';
import { intero, mescola } from '../../domain/casuale';
import { daA, generatore, risultato, testiEsercizi } from '../aiuti';

const t = testiEsercizi(testi);

export const GENERATORI_C02 = [
  generatore('C02-bilancia', 530, (casuale) => {
    const totale = intero(casuale, 6, 12);
    const [a, c] = mescola(casuale, daA(1, totale - 1)).slice(0, 2) as [number, number];
    return {
      testo: t('manca', { e: `${a} + ${totale - a} = ${c} + x` }),
      risposta: risultato(totale - c, { incognita: 'x' }),
      soluzione: t('bilancia.sol', { a, b: totale - a, c, totale, valore: totale - c }),
    };
  }),
  // Tre possibilità: indovinando si vince una volta su tre.
  generatore(
    'C02-confronto',
    545,
    (casuale) => {
      const [a, b, c] = [intero(casuale, 1, 9), intero(casuale, 1, 9), intero(casuale, 1, 9)];
      const d = Math.max(1, a + b - c + intero(casuale, -1, 1));
      const [s, u] = [a + b, c + d];
      return {
        testo: t('confronto', { s: `${a} + ${b}`, u: `${c} + ${d}` }),
        risposta: { modo: 'scelta', opzioni: [t('minore'), t('uguale'), t('maggiore')], corretta: s < u ? 0 : s === u ? 1 : 2 },
        soluzione: t('confronto.sol', { a, b, c, d, s, u, segno: s < u ? '<' : s === u ? '=' : '>' }),
      };
    },
    false,
  ),
  generatore('C02-differenza', 565, (casuale) => {
    const [r, b] = [intero(casuale, 4, 12), intero(casuale, 2, 8)];
    const c = intero(casuale, 1, r - 1);
    return {
      testo: t('manca', { e: `${r + b} - ${b} = ${c} + x` }),
      risposta: risultato(r - c, { incognita: 'x' }),
      soluzione: t('differenza.sol', { a: r + b, b, c, r, valore: r - c }),
    };
  }),
  generatore('C02-compensa', 590, (casuale) => {
    // Un addendo aumenta, l'altro diminuisce della stessa quantità.
    const [a, k] = [intero(casuale, 2, 9), intero(casuale, 1, 3)];
    const b = intero(casuale, k + 1, 10);
    return {
      testo: t('manca', { e: `${a} + ${b} = ${a + k} + x` }),
      risposta: risultato(b - k, { incognita: 'x' }),
      soluzione: t('compensa.sol', { a, b, c: a + k, k, valore: b - k }),
    };
  }),
];
