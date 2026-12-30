import testi from '../../../content/it/funzioni/F05.json';
import { intero, scegli } from '../../domain/casuale';
import { daA, generatore, mcdInteri, num, pulito, ridotta, risultato, testiEsercizi } from '../aiuti';
import { coordinate, figuraLarga } from '../figure';
import { assi } from '../grafici';
import { razionale } from '../verifica/razionale';

const t = testiEsercizi(testi);

export const GENERATORI_F05 = [
  generatore('F05-valore-che-manca', 1130, (casuale) => {
    const [x1, k, x2] = [intero(casuale, 2, 8), intero(casuale, 3, 25) / 2, intero(casuale, 9, 15)];
    const y1 = pulito(k * x1);
    return {
      testo: t(scegli(casuale, ['stoffa', 'tubo'] as const), { x1, y1: num(y1), x2 }),
      risposta: risultato(k * x2),
      soluzione: t('manca.sol', { x1, y1: num(y1), k: num(k), x2, valore: num(k * x2) }),
    };
  }),
  generatore('F05-costante-dal-grafico', 1230, (casuale) => {
    const [x, y] = scegli(casuale, daA(2, 9).flatMap((a) => daA(1, 9).filter((b) => mcdInteri(a, b) === 1).map((b) => [a, b] as const)));
    return {
      testo: t('costante', { p: coordinate([x, y]) }),
      figura: figuraLarga(t('costante.fig', { p: coordinate([x, y]) }), assi({ nome: 'x', massimo: 10, passo: 1 }, { nome: 'y', massimo: 10, passo: 1 }, { spezzate: [[[0, 0], y > x ? [(10 * x) / y, 10] : [10, (10 * y) / x]]], punti: [[x, y]] })),
      risposta: ridotta(razionale(y, x), { incognita: 'k' }),
      soluzione: t('costante.sol', { p: coordinate([x, y]), x, y, valore: `\\frac{${y}}{${x}}` }),
    };
  }),
  generatore('F05-aumento', 1330, (casuale) => {
    const [dx, k, x] = [intero(casuale, 2, 6), intero(casuale, 3, 19) / 2, intero(casuale, 7, 20)];
    return {
      testo: t('aumento', { dx, dy: num(k * dx), x }),
      risposta: risultato(k * x),
      soluzione: t('aumento.sol', { dx, dy: num(k * dx), k: num(k), x, valore: num(k * x) }),
    };
  }),
  generatore('F05-somma-nota', 1430, (casuale) => {
    const [k, x] = [intero(casuale, 2, 7), intero(casuale, 3, 15)];
    const somma = casuale() < 0.5;
    const s = somma ? x * (k + 1) : x * (k - 1);
    return {
      testo: t(somma ? 'somma' : 'differenza', { k, s }),
      risposta: risultato(k * x),
      soluzione: t(somma ? 'somma.sol' : k === 2 ? 'differenzaDue.sol' : 'differenza.sol', { k, s, parti: somma ? k + 1 : k - 1, x, valore: k * x }),
    };
  }),
];
