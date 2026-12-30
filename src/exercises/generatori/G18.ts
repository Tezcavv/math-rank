import testi from '../../../content/it/geometria/G18.json';
import { intero, scegli } from '../../domain/casuale';
import { daA, generatore, num, risultato, testiEsercizi } from '../aiuti';
import { figura, parallelogramma } from '../figure';

const t = testiEsercizi(testi);

export const GENERATORI_G18 = [
  generatore('G18-parallelogramma', 1040, (casuale) => {
    const a = intero(casuale, 35, 85);
    const doppio = casuale() < 0.4;
    return {
      testo: t(doppio ? 'dueOttusi' : 'ottuso', { a }),
      figura: figura(t('ottuso.fig', { a }), parallelogramma({ angoli: [`${a}°`] })),
      risposta: risultato(doppio ? 360 - 2 * a : 180 - a),
      soluzione: t(doppio ? 'dueOttusi.sol' : 'ottuso.sol', { a, b: 180 - a, valore: doppio ? 360 - 2 * a : 180 - a }),
    };
  }),
  generatore('G18-somma-angoli', 1140, (casuale) => {
    const n = intero(casuale, 5, 40);
    return { testo: t('somma', { n }), risposta: risultato((n - 2) * 180), soluzione: t('somma.sol', { n, tr: n - 2, valore: num((n - 2) * 180) }) };
  }),
  generatore('G18-angolo-mancante', 1230, (casuale) => {
    const angoli = Array.from({ length: 4 }, () => intero(casuale, 90, 125));
    const somma = angoli.reduce((s, a) => s + a);
    return {
      testo: t('manca', { a: angoli[0]!, b: angoli[1]!, c: angoli[2]!, d: angoli[3]! }),
      risposta: risultato(540 - somma),
      soluzione: t('manca.sol', { a: angoli[0]!, b: angoli[1]!, c: angoli[2]!, d: angoli[3]!, somma, valore: 540 - somma }),
    };
  }),
  generatore('G18-regolare', 1340, (casuale) => {
    const n = scegli(casuale, daA(5, 72).filter((k) => 360 % k === 0));
    const e = 360 / n;
    if (casuale() < 0.5) return { testo: t('angoloRegolare', { n }), risposta: risultato(180 - e), soluzione: t('angoloRegolare.sol', { n, e, valore: 180 - e }) };
    return { testo: t('latiRegolare', { i: 180 - e }), risposta: risultato(n), soluzione: t('latiRegolare.sol', { i: 180 - e, e, valore: n }) };
  }),
  generatore('G18-diagonali', 1440, (casuale) => {
    const n = intero(casuale, 6, 40);
    return { testo: t('diagonali', { n }), risposta: risultato((n * (n - 3)) / 2), soluzione: t('diagonali.sol', { n, d: n - 3, p: n * (n - 3), valore: (n * (n - 3)) / 2 }) };
  }),
];
