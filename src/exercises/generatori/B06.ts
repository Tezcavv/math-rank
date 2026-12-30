import testi from '../../../content/it/numeri/B06.json';
import { intero, scegli } from '../../domain/casuale';
import { daA, generatore, risultato, testiEsercizi } from '../aiuti';

const t = testiEsercizi(testi);

export const GENERATORI_B06 = [
  generatore('B06-componi', 610, (casuale) => {
    const [d, u] = [intero(casuale, 1, 9), intero(casuale, 0, 9)];
    return {
      testo: t('componi', { d, u }),
      risposta: risultato(10 * d + u),
      soluzione: t('componi.sol', { d, u, decine: 10 * d, valore: 10 * d + u }),
    };
  }),
  generatore('B06-conta', 640, (casuale) => {
    const [passo, inizio] = [10, intero(casuale, 1, 59)];
    const avanti = casuale() < 0.5;
    const [a, b, c, valore] = [0, 1, 2, 3].map((i) => inizio + passo * (avanti ? i : 3 - i)) as [number, number, number, number];
    return {
      testo: t('conta', { lista: `${a} ;\\; ${b} ;\\; ${c}` }),
      risposta: risultato(valore),
      soluzione: t(avanti ? 'avanti.sol' : 'indietro.sol', { c, valore }),
    };
  }),
  generatore('B06-indovina', 660, (casuale) => {
    const d = intero(casuale, 1, 9);
    const u = scegli(casuale, daA(0, 9).filter((cifra) => cifra !== d));
    const k = Math.abs(u - d);
    return {
      testo: t(u > d ? 'inPiu' : 'inMeno', { d, k }),
      risposta: risultato(10 * d + u),
      soluzione: t('indovina.sol', { conto: `${d} ${u > d ? '+' : '-'} ${k} = ${u}`, u, decine: 10 * d, valore: 10 * d + u }),
    };
  }),
  generatore('B06-cambio', 685, (casuale) => {
    const [d, u] = [intero(casuale, 2, 7), intero(casuale, 11, 28)];
    return {
      testo: t('cambio', { d, u }),
      risposta: risultato(10 * d + u),
      soluzione: t('cambio.sol', { d, u, decine: 10 * d, valore: 10 * d + u }),
    };
  }),
];
