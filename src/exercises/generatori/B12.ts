import testi from '../../../content/it/numeri/B12.json';
import { intero, scegli } from '../../domain/casuale';
import { generatore, risultato, testiEsercizi } from '../aiuti';
import { fraz } from './N04';

const t = testiEsercizi(testi);

export const GENERATORI_B12 = [
  generatore('B12-parte', 720, (casuale) => {
    const b = intero(casuale, 3, 12);
    const a = intero(casuale, 2, b - 1);
    const f = fraz(a, b);
    return {
      testo: t(scegli(casuale, ['torta', 'cioccolata'] as const), { a, b }),
      risposta: { modo: 'equivalente', valore: f },
      soluzione: t('parte.sol', { b, uno: fraz(1, b), a, passaggi: `${a} \\cdot ${fraz(1, b)} = ${f}` }),
    };
  }),
  generatore('B12-resta', 750, (casuale) => {
    const b = intero(casuale, 4, 12);
    const a = intero(casuale, 1, b - 2);
    return {
      testo: t('percorso', { f: fraz(a, b) }),
      risposta: { modo: 'equivalente', valore: fraz(b - a, b) },
      soluzione: t('resta.sol', { b, intero: `1 = ${fraz(b, b)}`, passaggi: `${fraz(b, b)} - ${fraz(a, b)} = ${fraz(b - a, b)}` }),
    };
  }),
  generatore('B12-di-un-numero', 770, (casuale) => {
    const [b, q] = [intero(casuale, 2, 10), intero(casuale, 3, 12)];
    return {
      testo: t(scegli(casuale, ['minuti', 'soldi'] as const), { f: fraz(1, b), n: b * q }),
      risposta: risultato(q),
      soluzione: t('numero.sol', { f: fraz(1, b), b, n: b * q, q }),
    };
  }),
  generatore('B12-al-contrario', 795, (casuale) => {
    const [b, q] = [intero(casuale, 2, 10), intero(casuale, 3, 12)];
    return {
      testo: t('contrario', { f: fraz(1, b), q }),
      risposta: risultato(b * q),
      soluzione: t('contrario.sol', { b, q, valore: b * q }),
    };
  }),
];
