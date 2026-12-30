import testi from '../../../content/it/geometria/G04.json';
import { intero } from '../../domain/casuale';
import { generatore, risultato, testiEsercizi } from '../aiuti';
import { figura, orologio } from '../figure';

const t = testiEsercizi(testi);

/** 9 e 5 diventano 9:05. Si scrive fuori dalle formule: lì i due punti sono una divisione. */
const ora = (ore: number, minuti: number) => `${ore}:${String(minuti).padStart(2, '0')}`;

export const GENERATORI_G04 = [
  generatore('G04-lancetta', 615, (casuale) => {
    const [ore, tacca] = [intero(casuale, 1, 12), intero(casuale, 1, 11)];
    return {
      testo: t(ore === 1 ? 'lancettaUna' : 'lancetta', { ore, tacca }),
      figura: figura(t('lancetta.fig', { tacca }), orologio(ore, 5 * tacca)),
      risposta: risultato(5 * tacca),
      soluzione: t('lancetta.sol', { tacca, valore: 5 * tacca }),
    };
  }),
  generatore('G04-stessa-ora', 640, (casuale) => {
    const [ore, da, d] = [intero(casuale, 7, 22), 5 * intero(casuale, 0, 5), 5 * intero(casuale, 3, 6)];
    return {
      testo: t('durata', { inizio: ora(ore, da), fine: ora(ore, da + d) }),
      risposta: risultato(d),
      soluzione: t('stessa.sol', { da, a: da + d, valore: d }),
    };
  }),
  generatore('G04-in-minuti', 660, (casuale) => {
    const [ore, minuti] = [intero(casuale, 1, 3), 5 * intero(casuale, 1, 11)];
    return {
      testo: t(ore === 1 ? 'unaOra' : 'inMinuti', { ore, minuti }),
      risposta: risultato(60 * ore + minuti),
      soluzione: t('inMinuti.sol', { ore, minuti, p: 60 * ore, valore: 60 * ore + minuti }),
    };
  }),
  generatore('G04-passa-l-ora', 690, (casuale) => {
    const [ore, da, a] = [intero(casuale, 7, 21), 5 * intero(casuale, 6, 11), 5 * intero(casuale, 1, 5)];
    return {
      testo: t('durata', { inizio: ora(ore, da), fine: ora(ore + 1, a) }),
      risposta: risultato(60 - da + a),
      soluzione: t('passa.sol', { da, a, intera: ora(ore + 1, 0), r: 60 - da, valore: 60 - da + a }),
    };
  }),
  generatore('G04-piu-ore', 760, (casuale) => {
    const [ore, piu] = [intero(casuale, 6, 18), intero(casuale, 2, 4)];
    const [da, a] = [5 * intero(casuale, 5, 11), 5 * intero(casuale, 1, 4)];
    const intere = 60 * (piu - 1);
    return {
      testo: t('treno', { inizio: ora(ore, da), fine: ora(ore + piu, a) }),
      risposta: risultato(60 - da + intere + a),
      soluzione: t('treno.sol', {
        prima: ora(ore + 1, 0), ultima: ora(ore + piu, 0), da, r: 60 - da, n: piu - 1, intere, a, valore: 60 - da + intere + a,
      }),
    };
  }),
];
