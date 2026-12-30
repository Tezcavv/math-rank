import testi from '../../../content/it/geometria/G08.json';
import { intero, scegli } from '../../domain/casuale';
import { daA, generatore, num, risultato, testiEsercizi } from '../aiuti';

const t = testiEsercizi(testi);

/** Unità grande, unità piccola e quante piccole servono per fare una grande. */
const UNITA = [
  ['m', 'cm', 100],
  ['km', 'm', 1000],
  ['cm', 'mm', 10],
  ['kg', 'g', 1000],
  ['m', 'mm', 1000],
] as const;

export const GENERATORI_G08 = [
  generatore('G08-in-piccole', 715, (casuale) => {
    const [grande, piccola, k] = scegli(casuale, UNITA);
    const a = intero(casuale, 1, 9);
    const b = k === 10 ? intero(casuale, 1, 9) : 5 * intero(casuale, 1, k / 5 - 1);
    return {
      testo: t('somma', { a, grande, b: num(b), piccola }),
      risposta: risultato(k * a + b),
      soluzione: t('somma.sol', { a, grande, piccola, k: num(k), p: num(k * a), b, valore: num(k * a + b) }),
    };
  }),
  generatore('G08-in-grandi', 740, (casuale) => {
    const [grande, piccola, k] = scegli(casuale, UNITA);
    const a = intero(casuale, 2, 40);
    return {
      testo: t('grandi', { n: num(k * a), piccola, grande }),
      risposta: risultato(a),
      soluzione: t('grandi.sol', { n: num(k * a), k: num(k), piccola, grande, valore: a }),
    };
  }),
  generatore('G08-resta', 770, (casuale) => {
    const [a, taglio] = [intero(casuale, 2, 6), 5 * intero(casuale, 5, 35)];
    return {
      testo: t(scegli(casuale, ['asse', 'corda'] as const), { a, taglio }),
      risposta: risultato(100 * a - taglio),
      soluzione: t('resta.sol', { a, taglio, p: 100 * a, valore: 100 * a - taglio }),
    };
  }),
  generatore('G08-quante-volte', 795, (casuale) => {
    const [litri, bicchiere] = scegli(casuale, daA(1, 6).flatMap((l) => [100, 125, 200, 250, 500].map((b) => [l, b] as const)));
    return {
      testo: t(litri === 1 ? 'unLitro' : 'bicchieri', { litri, bicchiere }),
      risposta: risultato((1000 * litri) / bicchiere),
      soluzione: t('bicchieri.sol', { litri, bicchiere, p: 1000 * litri, valore: (1000 * litri) / bicchiere }),
    };
  }),
  generatore('G08-tre-misure', 850, (casuale) => {
    const [n, g, kg] = [intero(casuale, 2, 6), 50 * intero(casuale, 2, 9), intero(casuale, 1, 3)];
    return {
      testo: t('pacco', { n, g, kg }),
      risposta: risultato(n * g + 1000 * kg),
      soluzione: t('pacco.sol', { n, g, kg, p: n * g, q: 1000 * kg, valore: n * g + 1000 * kg }),
    };
  }),
];
