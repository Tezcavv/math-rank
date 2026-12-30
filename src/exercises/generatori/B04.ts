import testi from '../../../content/it/numeri/B04.json';
import { intero } from '../../domain/casuale';
import { generatore, risultato, testiEsercizi } from '../aiuti';

const t = testiEsercizi(testi);

export const GENERATORI_B04 = [
  generatore('B04-fino-a-dieci', 520, (casuale) => {
    const totale = intero(casuale, 6, 10);
    const a = intero(casuale, 1, totale - 1);
    return manca(casuale() < 0.5 ? `${a} + x` : `x + ${a}`, totale, a, totale - a);
  }),
  generatore('B04-fino-a-venti', 560, (casuale) => {
    const totale = intero(casuale, 11, 20);
    const a = intero(casuale, 2, totale - 2);
    return manca(casuale() < 0.5 ? `${a} + x` : `x + ${a}`, totale, a, totale - a);
  }),
  generatore('B04-sottrazione', 590, (casuale) => {
    const [a, b] = [intero(casuale, 2, 10), intero(casuale, 2, 10)];
    if (casuale() < 0.5) {
      return {
        testo: t('manca', { e: `x - ${a} = ${b}` }),
        risposta: risultato(a + b, { incognita: 'x' }),
        soluzione: t('primo.sol', { a, b, valore: a + b }),
      };
    }
    return {
      testo: t('manca', { e: `${a + b} - x = ${b}` }),
      risposta: risultato(a, { incognita: 'x' }),
      soluzione: t('secondo.sol', { totale: a + b, b, valore: a }),
    };
  }),
];

function manca(sinistra: string, totale: number, a: number, valore: number) {
  return {
    testo: t('manca', { e: `${sinistra} = ${totale}` }),
    risposta: risultato(valore, { incognita: 'x' }),
    soluzione: t('somma.sol', { totale, a, valore }),
  };
}
