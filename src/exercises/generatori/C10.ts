import testi from '../../../content/it/algebra/C10.json';
import { intero, mescola, scegli } from '../../domain/casuale';
import { daA, generatore, risultato, testiEsercizi } from '../aiuti';

const t = testiEsercizi(testi);

export const GENERATORI_C10 = [
  generatore('C10-una-lettera', 910, (casuale) => {
    const [a, k, b] = [intero(casuale, 2, 12), intero(casuale, 2, 9), intero(casuale, 1, 20)];
    const piu = casuale() < 0.6 || k * a <= b;
    const segno = piu ? '+' : '-';
    const valore = piu ? k * a + b : k * a - b;
    return {
      testo: t('calcolaA', { e: `${k} \\cdot a ${segno} ${b}`, a }),
      risposta: risultato(valore),
      soluzione: t('sostituisci.sol', { passaggi: `${k} \\cdot ${a} ${segno} ${b} = ${k * a} ${segno} ${b} = ${valore}` }),
    };
  }),
  generatore('C10-due-lettere', 940, (casuale) => {
    const [a, b] = mescola(casuale, daA(2, 10)).slice(0, 2) as [number, number];
    const [k, h] = [intero(casuale, 2, 6), intero(casuale, 2, 6)];
    return {
      testo: t('calcolaAB', { e: `${k} \\cdot a + ${h} \\cdot b`, a, b }),
      risposta: risultato(k * a + h * b),
      soluzione: t('sostituisci.sol', { passaggi: `${k} \\cdot ${a} + ${h} \\cdot ${b} = ${k * a} + ${h * b} = ${k * a + h * b}` }),
    };
  }),
  generatore('C10-formula', 960, (casuale) => {
    const [f, p, n] = [intero(casuale, 5, 40), intero(casuale, 2, 12), intero(casuale, 3, 15)];
    return {
      testo: t(scegli(casuale, ['palestra', 'stampa'] as const), { f, p, n }),
      risposta: risultato(f + p * n),
      soluzione: t('sostituisci.sol', { passaggi: `${f} + ${p} \\cdot ${n} = ${f} + ${p * n} = ${f + p * n}` }),
    };
  }),
  generatore('C10-quale-valore', 990, (casuale) => {
    const [k, n, b] = [intero(casuale, 2, 9), intero(casuale, 3, 15), intero(casuale, 2, 25)];
    return {
      testo: t('quale', { e: `${k} \\cdot n + ${b} = ${k * n + b}` }),
      risposta: risultato(n, { incognita: 'n' }),
      soluzione: t('quale.sol', { k, b, tot: k * n + b, p: k * n, valore: n }),
    };
  }),
];
