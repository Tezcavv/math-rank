import testi from '../../../content/it/numeri/B05.json';
import { intero, scegli } from '../../domain/casuale';
import { generatore, risultato, testiEsercizi } from '../aiuti';

const t = testiEsercizi(testi);

export const GENERATORI_B05 = [
  generatore('B05-insieme', 530, (casuale) => {
    const a = intero(casuale, 3, 14);
    const b = intero(casuale, 2, Math.min(9, 20 - a));
    return {
      testo: t(scegli(casuale, ['ricevi', 'piatti', 'passi'] as const), { a, b }),
      risposta: risultato(a + b),
      soluzione: t('insieme.sol', { a, b, valore: a + b }),
    };
  }),
  generatore('B05-togli', 560, (casuale) => {
    const a = intero(casuale, 8, 20);
    const b = intero(casuale, 2, Math.min(9, a - 2));
    return {
      testo: t(scegli(casuale, ['spendi', 'uova', 'pagine'] as const), { a, b }),
      risposta: risultato(a - b),
      soluzione: t('togli.sol', { a, b, valore: a - b }),
    };
  }),
  generatore('B05-mancano', 575, (casuale) => {
    const b = intero(casuale, 9, 20);
    const a = intero(casuale, 2, b - 2);
    return { testo: t('mancano', { a, b }), risposta: risultato(b - a), soluzione: t('mancano.sol', { a, b, valore: b - a }) };
  }),
  generatore('B05-due-passaggi', 595, (casuale) => {
    const [a, b] = [intero(casuale, 5, 12), intero(casuale, 2, 8)];
    const c = intero(casuale, 2, 9);
    return {
      testo: t('autobus', { a, b, c }),
      risposta: risultato(a + b - c),
      soluzione: t('autobus.sol', { a, b, c, somma: a + b, valore: a + b - c }),
    };
  }),
  generatore('B05-al-contrario', 640, (casuale) => {
    const [b, c] = [intero(casuale, 3, 15), intero(casuale, 3, 15)];
    return { testo: t('contrario', { b, c }), risposta: risultato(b + c), soluzione: t('contrario.sol', { b, c, valore: b + c }) };
  }),
];
