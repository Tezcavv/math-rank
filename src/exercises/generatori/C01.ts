import testi from '../../../content/it/algebra/C01.json';
import { intero, mescola, scegli } from '../../domain/casuale';
import { daA, generatore, risultato, testiEsercizi } from '../aiuti';

const t = testiEsercizi(testi);

export const GENERATORI_C01 = [
  generatore('C01-ripete', 530, (casuale) => {
    const gruppo = mescola(casuale, daA(1, 9)).slice(0, 3);
    // Due gruppi interi e una parte del terzo.
    const parziale = intero(casuale, 1, 2);
    const visibili = [...gruppo, ...gruppo, ...gruppo.slice(0, parziale)];
    return {
      testo: t('ripete', { lista: visibili.join(' ;\\; ') }),
      risposta: risultato(gruppo[parziale]!),
      soluzione: t(parziale === 1 ? 'ripete1.sol' : 'ripete2.sol', {
        gruppo: gruppo.join(' ;\\; '),
        valore: gruppo[parziale]!,
      }),
    };
  }),
  generatore('C01-buco', 555, (casuale) => {
    const d = intero(casuale, 2, 4);
    const inizio = intero(casuale, 0, 20 - 4 * d);
    const numeri = daA(0, 4).map((i) => inizio + i * d);
    const buco = intero(casuale, 1, 3);
    return {
      testo: t('buco', { lista: numeri.map((n, i) => (i === buco ? '\\ldots' : n)).join(' ;\\; ') }),
      risposta: risultato(numeri[buco]!),
      soluzione: t('buco.sol', { d, prima: numeri[buco - 1]!, valore: numeri[buco]! }),
    };
  }),
  generatore('C01-due-salti', 580, (casuale) => {
    const [a, b] = scegli(casuale, [[1, 2], [2, 1], [1, 3], [3, 1], [2, 3], [3, 2]] as const);
    const inizio = intero(casuale, 0, 20 - 3 * (a + b) + a);
    const numeri = [0, a, a + b, 2 * a + b, 2 * a + 2 * b, 3 * a + 2 * b].map((n) => inizio + n);
    return {
      testo: t('prossimo', { lista: numeri.slice(0, 5).join(' ;\\; ') }),
      risposta: risultato(numeri[5]!),
      soluzione: t('salti.sol', { a, b, ultimo: numeri[4]!, valore: numeri[5]! }),
    };
  }),
  generatore('C01-salti-crescenti', 640, (casuale) => {
    const [inizio, primo] = [intero(casuale, 0, 12), intero(casuale, 1, 4)];
    const numeri = [0, primo, 2 * primo + 1, 3 * primo + 3, 4 * primo + 6].map((n) => inizio + n);
    return {
      testo: t('prossimo', { lista: numeri.slice(0, 4).join(' ;\\; ') }),
      risposta: risultato(numeri[4]!),
      soluzione: t('crescenti.sol', {
        s1: primo, s2: primo + 1, s3: primo + 2, s4: primo + 3, ultimo: numeri[3]!, valore: numeri[4]!,
      }),
    };
  }),
];
