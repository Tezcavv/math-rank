import testi from '../../../content/it/algebra/C04.json';
import { intero, scegli } from '../../domain/casuale';
import { daA, generatore, risultato, testiEsercizi } from '../aiuti';

const t = testiEsercizi(testi);

export const GENERATORI_C04 = [
  generatore('C04-salto', 620, (casuale) => {
    const d = intero(casuale, 3, 9);
    const inizio = intero(casuale, 1, 40);
    const avanti = casuale() < 0.5;
    const numeri = daA(0, 4).map((i) => inizio + d * (avanti ? i : 4 - i));
    const buco = intero(casuale, 2, 4);
    return {
      testo: t('manca', { lista: numeri.map((n, i) => (i === buco ? '\\ldots' : n)).join(' ;\\; ') }),
      risposta: risultato(numeri[buco]!),
      soluzione: t(avanti ? 'avanti.sol' : 'indietro.sol', { a: numeri[0]!, b: numeri[1]!, d, prima: numeri[buco - 1]!, valore: numeri[buco]! }),
    };
  }),
  generatore('C04-doppio', 655, (casuale) => {
    const [inizio, quanti] = [intero(casuale, 1, 12), intero(casuale, 3, 4)];
    const cresce = casuale() < 0.5;
    const salita = daA(0, quanti).map((i) => inizio * 2 ** i);
    const numeri = cresce ? salita : salita.toReversed();
    const [ultimo, valore] = numeri.slice(-2) as [number, number];
    return {
      testo: t('prossimo', { lista: numeri.slice(0, -1).join(' ;\\; ') }),
      risposta: risultato(valore),
      soluzione: t(cresce ? 'doppio.sol' : 'meta.sol', { ultimo, valore }),
    };
  }),
  generatore('C04-sesto', 690, (casuale) => {
    const [a, d, posto] = [intero(casuale, 2, 15), intero(casuale, 3, 9), intero(casuale, 5, 7)];
    return {
      testo: t('posto', { a, d, posto }),
      risposta: risultato(a + (posto - 1) * d),
      soluzione: t('posto.sol', { a, d, posto, salti: posto - 1, tot: (posto - 1) * d, valore: a + (posto - 1) * d }),
    };
  }),
  generatore('C04-lontano', 760, (casuale) => {
    const [a, d, posto] = [intero(casuale, 1, 9), intero(casuale, 2, 9), scegli(casuale, [11, 21, 31, 41])];
    return {
      testo: t('lontano', { lista: [0, 1, 2].map((i) => a + i * d).join(' ;\\; '), posto }),
      risposta: risultato(a + (posto - 1) * d),
      soluzione: t('lontano.sol', { a, d, posto, salti: posto - 1, tot: (posto - 1) * d, valore: a + (posto - 1) * d }),
    };
  }),
];
