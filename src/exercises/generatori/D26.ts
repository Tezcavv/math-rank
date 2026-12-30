import testi from '../../../content/it/dati/D26.json';
import { intero, mescola, scegli } from '../../domain/casuale';
import { daA, generatore, num, risultato, testiEsercizi } from '../aiuti';

const t = testiEsercizi(testi);

export const GENERATORI_D26 = [
  generatore('D26-con-ripetizione', 1530, (casuale) => {
    const [n, k] = scegli(casuale, [[2, 3], [2, 4], [2, 5], [2, 6], [2, 7], [2, 8], [3, 2], [3, 3], [3, 4], [3, 5], [4, 2], [4, 3], [4, 4], [5, 2], [5, 3], [5, 4], [6, 2], [6, 3], [7, 2], [7, 3], [8, 2], [8, 3], [9, 2], [9, 3]] as const);
    return {
      testo: t(scegli(casuale, ['lucchetto', 'quiz'] as const), { n, k }),
      risposta: risultato(n ** k),
      soluzione: t('ripetizione.sol', { n, k, prodotto: Array.from({ length: k }, () => n).join(' \\cdot '), valore: num(n ** k) }),
    };
  }),
  generatore('D26-cifre-diverse', 1630, (casuale) => {
    const massima = intero(casuale, 4, 9);
    const quante = scegli(casuale, [2, 3]);
    const cifre = mescola(casuale, daA(1, 9)).slice(0, massima - 1).toSorted((a, b) => a - b);
    // Lo zero c'è sempre: non può stare all'inizio.
    const m = cifre.length;
    const fattori = quante === 3 ? [m, m, m - 1] : [m, m];
    return {
      testo: t(quante === 3 ? 'cifreTre' : 'cifreDue', { cifre: [0, ...cifre].join('$, $') }),
      risposta: risultato(fattori.reduce((a, b) => a * b)),
      soluzione: t(quante === 3 ? 'cifreTre.sol' : 'cifreDue.sol', { tutte: m + 1, m, meno: m - 1, prodotto: fattori.join(' \\cdot '), valore: num(fattori.reduce((a, b) => a * b)) }),
    };
  }),
  generatore('D26-numeri-pari', 1730, (casuale) => {
    for (;;) {
      const n = intero(casuale, 4, 8);
      const cifre = mescola(casuale, daA(1, 9)).slice(0, n).toSorted((a, b) => a - b);
      const pari = cifre.filter((c) => c % 2 === 0);
      if (pari.length < 2) continue;
      const valore = pari.length * (n - 1) * (n - 2);
      return {
        testo: t('pari', { cifre: cifre.join('$, $') }),
        risposta: risultato(valore),
        soluzione: t('pari.sol', { pari: pari.join('$, $'), p: pari.length, n, meno: n - 1, menoDue: n - 2, valore }),
      };
    }
  }),
  generatore('D26-almeno-una', 1830, (casuale) => {
    const [n, k] = [intero(casuale, 4, 10), scegli(casuale, [2, 3])];
    const proibite = intero(casuale, 1, n - 2);
    const altre = n - proibite;
    return {
      testo: t(proibite === 1 ? 'almenoUna' : 'almeno', { n, k, proibite }),
      risposta: risultato(n ** k - altre ** k),
      soluzione: t('almeno.sol', { n, k, altre, tutti: n ** k, senza: altre ** k, valore: n ** k - altre ** k }),
    };
  }),
  generatore('D26-bandiere', 1930, (casuale) => {
    const [c, strisce] = [intero(casuale, 4, 9), scegli(casuale, [3, 4, 5])];
    const chiusa = casuale() < 0.5;
    // Strisce vicine diverse; se "chiusa", la prima e la terza sono anche diverse tra loro.
    const fattori = [c, ...Array.from({ length: strisce - 1 }, (_, i) => (chiusa && i === 1 ? c - 2 : c - 1))];
    const valore = fattori.reduce((a, b) => a * b);
    return {
      testo: t(chiusa ? 'bandieraDiverse' : 'bandiera', { c, strisce }),
      risposta: risultato(valore),
      soluzione: t(chiusa ? 'bandieraDiverse.sol' : 'bandiera.sol', { c, meno: c - 1, menoDue: c - 2, prodotto: fattori.join(' \\cdot '), valore: num(valore) }),
    };
  }),
];
