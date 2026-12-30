import testi from '../../../content/it/numeri/B17.json';
import { intero, mescola, scegli } from '../../domain/casuale';
import { daA, generatore, num, risultato, testiEsercizi } from '../aiuti';

const t = testiEsercizi(testi);

/** Centesimi scritti sempre con due cifre decimali: 250 diventa 2,50. */
const dueCifre = (centesimi: number) => (centesimi / 100).toFixed(2).replace('.', '{,}');

export const GENERATORI_B17 = [
  generatore('B17-scrivi', 815, (casuale) => {
    const [u, d, c] = [intero(casuale, 0, 20), intero(casuale, 0, 9), intero(casuale, 1, 9)];
    const valore = (100 * u + 10 * d + c) / 100;
    const [decimi, centesimi] = [num(d / 10), num(c / 100)];
    if (d === 0) {
      return { testo: t('senzaDecimi', { u, c }), risposta: risultato(valore), soluzione: t('senzaDecimi.sol', { c, u, centesimi, valore: num(valore) }) };
    }
    return {
      testo: t('scrivi', { u, d, c }),
      risposta: risultato(valore),
      soluzione: t('scrivi.sol', { u, decimi, centesimi, valore: num(valore) }),
    };
  }),
  // Indovinando si vince una volta su tre: non adatta alla serie.
  generatore(
    'B17-confronto',
    840,
    (casuale) => {
      // Stessa parte intera e numero diverso di cifre: 0,5 contro 0,45.
      const base = 100 * intero(casuale, 0, 12);
      const decimi = base + 10 * intero(casuale, 2, 9);
      const altri = mescola(casuale, daA(1, 99).filter((n) => n % 10 !== 0)).slice(0, 2).map((n) => base + n);
      const tre = mescola(casuale, [decimi, ...altri]) as [number, number, number];
      const ordinati = tre.toSorted((x, y) => y - x).map((n) => dueCifre(n));
      const massimo = Math.max(...tre) / 100;
      return {
        testo: t('confronto', { n1: num(tre[0] / 100), n2: num(tre[1] / 100), n3: num(tre[2] / 100) }),
        risposta: risultato(massimo),
        soluzione: t('confronto.sol', { ordine: ordinati.join(' > '), valore: num(massimo) }),
      };
    },
    false,
  ),
  generatore('B17-somma', 860, (casuale) => {
    const [a, b] = [10 * intero(casuale, 11, 199), scegli(casuale, daA(105, 989).filter((n) => n % 10 !== 0))];
    const [p, q] = casuale() < 0.5 ? [a, b] : [b, a];
    return {
      testo: t('calcola', { e: `${num(p / 100)} + ${num(q / 100)}` }),
      risposta: risultato((a + b) / 100),
      soluzione: t('somma.sol', { passaggi: `${dueCifre(p)} + ${dueCifre(q)} = ${num((a + b) / 100)}` }),
    };
  }),
  generatore('B17-differenza', 885, (casuale) => {
    const a = scegli(casuale, [100, 10]) * intero(casuale, 5, 20) + 1000;
    const b = scegli(casuale, daA(105, 989).filter((n) => n % 10 !== 0));
    return {
      testo: t('calcola', { e: `${num(a / 100)} - ${num(b / 100)}` }),
      risposta: risultato((a - b) / 100),
      soluzione: t('differenza.sol', { passaggi: `${dueCifre(a)} - ${dueCifre(b)} = ${num((a - b) / 100)}` }),
    };
  }),
  generatore('B17-manca', 945, (casuale) => {
    const [x, b] = [intero(casuale, 105, 899), intero(casuale, 105, 899)];
    return {
      testo: t('manca', { e: `x + ${num(b / 100)} = ${num((x + b) / 100)}` }),
      risposta: risultato(x / 100, { incognita: 'x' }),
      soluzione: t('manca.sol', { totale: dueCifre(x + b), b: dueCifre(b), valore: num(x / 100) }),
    };
  }),
];
