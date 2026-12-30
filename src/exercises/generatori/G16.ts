import testi from '../../../content/it/geometria/G16.json';
import { intero, scegli } from '../../domain/casuale';
import { daA, generatore, risultato, testiEsercizi } from '../aiuti';
import { angoliVicini, figura, retteIncrociate } from '../figure';

const t = testiEsercizi(testi);

export const GENERATORI_G16 = [
  generatore('G16-completa', 1040, (casuale) => {
    const tutto = scegli(casuale, [90, 180]);
    const a = intero(casuale, 8, tutto - 8);
    return {
      testo: t(tutto === 90 ? 'complementare' : 'supplementare', { a }),
      figura: figura(t('completa.fig', { tutto, a }), angoliVicini([a, tutto - a], [a < 18 ? '' : `${a}°`, tutto - a < 18 ? '' : '?'])),
      risposta: risultato(tutto - a),
      soluzione: t(tutto === 90 ? 'complementare.sol' : 'supplementare.sol', { a, valore: tutto - a }),
    };
  }),
  generatore('G16-opposti', 1140, (casuale) => {
    const a = intero(casuale, 25, 85);
    const opposti = casuale() < 0.5;
    return {
      testo: t(opposti ? 'acuti' : 'ottuso', { a }),
      figura: figura(t('opposti.fig', { a }), retteIncrociate(a, [`${a}°`])),
      risposta: risultato(opposti ? 2 * a : 180 - a),
      soluzione: t(opposti ? 'acuti.sol' : 'ottuso.sol', { a, valore: opposti ? 2 * a : 180 - a }),
    };
  }),
  generatore('G16-multiplo', 1240, (casuale) => {
    const tutto = scegli(casuale, [90, 180]);
    const k = scegli(casuale, daA(2, 19).filter((n) => tutto % (n + 1) === 0));
    const minore = tutto / (k + 1);
    const chiedeMaggiore = casuale() < 0.5;
    return {
      testo: t('multiplo', { tipo: t(tutto === 90 ? 'complementari' : 'supplementari'), k, quale: t(chiedeMaggiore ? 'maggiore' : 'minore') }),
      risposta: risultato(chiedeMaggiore ? k * minore : minore),
      soluzione: t(chiedeMaggiore ? 'multiploMaggiore.sol' : 'multiplo.sol', { tutto, k, parti: k + 1, minore, valore: k * minore }),
    };
  }),
  generatore('G16-differenza', 1340, (casuale) => {
    const tutto = scegli(casuale, [90, 180]);
    const minore = intero(casuale, 10, tutto / 2 - 5);
    const d = tutto - 2 * minore;
    return {
      testo: t('differenza', { tipo: t(tutto === 90 ? 'complementari' : 'supplementari'), d }),
      risposta: risultato(tutto - minore),
      soluzione: t('differenza.sol', { tutto, d, s: tutto - d, minore, valore: tutto - minore }),
    };
  }),
  generatore('G16-tre-parti', 1450, (casuale) => {
    // Le parti sommano a un divisore di 360, così gli angoli sono interi.
    const [a, b] = [intero(casuale, 1, 5), intero(casuale, 2, 7)];
    const c = scegli(casuale, [9, 10, 12, 15, 18, 20].map((n) => n - a - b).filter((n) => n > Math.max(a, b)));
    const [somma, tutto] = [a + b + c, scegli(casuale, [180, 360])];
    return {
      testo: t(tutto === 180 ? 'piatto' : 'giro', { a, b, c }),
      risposta: risultato((tutto / somma) * c),
      soluzione: t('parti.sol', { tutto, a, b, c, somma, una: tutto / somma, valore: (tutto / somma) * c }),
    };
  }),
];
