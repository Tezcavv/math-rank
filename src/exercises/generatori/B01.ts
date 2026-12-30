import testi from '../../../content/it/numeri/B01.json';
import { intero, mescola, scegli } from '../../domain/casuale';
import { daA, generatore, risultato, testiEsercizi } from '../aiuti';

const t = testiEsercizi(testi);

export const GENERATORI_B01 = [
  generatore('B01-vicino', 510, (casuale) => {
    const n = intero(casuale, 1, 19);
    const dopo = casuale() < 0.5;
    const valore = dopo ? n + 1 : n - 1;
    return { testo: t(dopo ? 'dopo' : 'prima', { n }), risposta: risultato(valore), soluzione: t(dopo ? 'dopo.sol' : 'prima.sol', { n, valore }) };
  }),
  // Indovinando si vince una volta su tre: non adatta alla serie.
  generatore(
    'B01-confronto',
    540,
    (casuale) => {
      const numeri = mescola(casuale, daA(1, 20)).slice(0, 3) as [number, number, number];
      const [a, b, c] = numeri.toSorted((x, y) => x - y) as [number, number, number];
      const grande = casuale() < 0.5;
      const valore = grande ? c : a;
      return {
        testo: t(grande ? 'grande' : 'piccolo', { n1: numeri[0], n2: numeri[1], n3: numeri[2] }),
        risposta: risultato(valore),
        soluzione: t('confronto.sol', { a, b, c, quale: t(grande ? 'ultimo' : 'primo'), valore }),
      };
    },
    false,
  ),
  generatore('B01-conta', 560, (casuale) => {
    const d = scegli(casuale, [2, 3, 5]);
    const inizio = intero(casuale, 0, 20 - 3 * d);
    const avanti = casuale() < 0.5;
    const numeri = [0, 1, 2, 3].map((i) => (avanti ? inizio + i * d : inizio + (3 - i) * d));
    const [a, b, c, valore] = numeri as [number, number, number, number];
    return {
      testo: t('conta', { lista: `${a} ;\\; ${b} ;\\; ${c}` }),
      risposta: risultato(valore),
      soluzione: t(avanti ? 'avanti.sol' : 'indietro.sol', { d, c, valore }),
    };
  }),
  generatore('B01-fila', 585, (casuale) => {
    const [a, b] = [intero(casuale, 2, 9), intero(casuale, 2, 9)];
    return { testo: t('fila', { a, b }), risposta: risultato(a + b + 1), soluzione: t('fila.sol', { a, b, valore: a + b + 1 }) };
  }),
];
