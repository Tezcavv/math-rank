import testi from '../../../content/it/numeri/B20.json';
import { intero, mescola } from '../../domain/casuale';
import { daA, generatore, risultato, testiEsercizi } from '../aiuti';

const t = testiEsercizi(testi);

export const GENERATORI_B20 = [
  generatore('B20-sale-scende', 920, (casuale) => {
    const [a, b] = [intero(casuale, 2, 12), intero(casuale, 2, 15)];
    if (casuale() < 0.5) {
      const valore = b - a;
      return { testo: t('sale', { a: -a, b }), risposta: risultato(valore), soluzione: t('sale.sol', { a: -a, b, valore }) };
    }
    const c = a + intero(casuale, 1, 12);
    return { testo: t('scende', { a, c }), risposta: risultato(a - c), soluzione: t('scende.sol', { a, resto: c - a, c, valore: a - c }) };
  }),
  // Indovinando si vince una volta su tre: non adatta alla serie.
  generatore(
    'B20-confronto',
    935,
    (casuale) => {
      const [a, b] = mescola(casuale, daA(1, 15)).slice(0, 2) as [number, number];
      const tre = mescola(casuale, [-a, -b, intero(casuale, 0, 9)]) as [number, number, number];
      const ordinati = tre.toSorted((x, y) => x - y);
      const bassa = casuale() < 0.6;
      const valore = bassa ? ordinati[0]! : ordinati[2]!;
      return {
        testo: t(bassa ? 'bassa' : 'alta', { n1: tre[0], n2: tre[1], n3: tre[2] }),
        risposta: risultato(valore),
        soluzione: t('confronto.sol', { ordine: ordinati.join(' < '), valore }),
      };
    },
    false,
  ),
  generatore('B20-differenza', 960, (casuale) => {
    const [a, b] = [intero(casuale, 2, 12), intero(casuale, 2, 18)];
    return { testo: t('differenza', { a: -a, b }), risposta: risultato(a + b), soluzione: t('differenza.sol', { a, b, valore: a + b }) };
  }),
  generatore('B20-conto', 985, (casuale) => {
    const [a, b, c] = [5 * intero(casuale, 2, 16), 10 * intero(casuale, 4, 15), 5 * intero(casuale, 2, 15)];
    return {
      testo: t('conto', { a: -a, b, c }),
      risposta: risultato(b - a - c),
      soluzione: t('conto.sol', { p1: `-${a} + ${b} = ${b - a}`, p2: `${b - a} - ${c} = ${b - a - c}` }),
    };
  }),
];
