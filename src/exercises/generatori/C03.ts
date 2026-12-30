import testi from '../../../content/it/algebra/C03.json';
import { intero, scegli } from '../../domain/casuale';
import { generatore, risultato, testiEsercizi } from '../aiuti';

const t = testiEsercizi(testi);

export const GENERATORI_C03 = [
  generatore('C03-di-piu', 535, (casuale) => {
    const piu = casuale() < 0.5;
    const [a, d] = [intero(casuale, 6, 14), intero(casuale, 2, 5)];
    const valore = piu ? a + d : a - d;
    return {
      testo: t(piu ? 'piu' : 'meno', { a, d }),
      risposta: risultato(valore),
      soluzione: t(piu ? 'piu.sol' : 'meno.sol', { a, d, valore }),
    };
  }),
  generatore('C03-al-contrario', 570, (casuale) => {
    const piu = casuale() < 0.5;
    const [a, d] = [intero(casuale, 7, 14), intero(casuale, 2, 5)];
    const valore = piu ? a - d : a + d;
    return {
      testo: t(piu ? 'contrarioPiu' : 'contrarioMeno', { a, d }),
      risposta: risultato(valore),
      soluzione: t(piu ? 'contrarioPiu.sol' : 'contrarioMeno.sol', { a, d, valore }),
    };
  }),
  generatore('C03-insieme', 595, (casuale) => {
    const [a, d] = [intero(casuale, 2, 8), intero(casuale, 1, 4)];
    return {
      testo: t(scegli(casuale, ['insiemeLibri', 'insiemeEuro'] as const), { a, d }),
      risposta: risultato(2 * a + d),
      soluzione: t('insieme.sol', { a, d, b: a + d, valore: 2 * a + d }),
    };
  }),
  generatore('C03-dividi-la-differenza', 660, (casuale) => {
    const [a, d] = [intero(casuale, 3, 20), intero(casuale, 2, 10)];
    return {
      testo: t('somma', { totale: 2 * a + d, d }),
      risposta: risultato(a),
      soluzione: t('somma.sol', { totale: 2 * a + d, d, doppio: 2 * a, valore: a }),
    };
  }),
];
