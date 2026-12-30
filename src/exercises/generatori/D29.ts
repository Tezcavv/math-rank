import testi from '../../../content/it/dati/D29.json';
import { intero, mescola, scegli } from '../../domain/casuale';
import { generatore, num, risultato, testiEsercizi } from '../aiuti';

const t = testiEsercizi(testi);

export const fattoriale = (n: number): number => (n <= 1 ? 1 : n * fattoriale(n - 1));

/** 4 · 3 · 2 · 1 */
const discesa = (n: number) => Array.from({ length: n }, (_, i) => n - i).join(' \\cdot ');

export const GENERATORI_D29 = [
  generatore('D29-podio', 1630, (casuale) => {
    const [n, posti] = [intero(casuale, 4, 12), scegli(casuale, [2, 3])];
    const fattori = Array.from({ length: posti }, (_, i) => n - i);
    const valore = fattori.reduce((a, b) => a * b);
    return {
      testo: t(posti === 3 ? scegli(casuale, ['podio', 'cariche'] as const) : scegli(casuale, ['finale', 'capitano'] as const), { n }),
      risposta: risultato(valore),
      soluzione: t('podio.sol', { n, prodotto: fattori.join(' \\cdot '), valore: num(valore) }),
    };
  }),
  generatore('D29-semplifica-fattoriali', 1660, (casuale) => {
    const n = intero(casuale, 5, 30);
    const sopra = casuale() < 0.5;
    const d = sopra ? 2 : intero(casuale, 1, 2);
    const valore = d === 1 ? n : n * (n - 1);
    const k = intero(casuale, 2, 9);
    return {
      testo: t(sopra ? 'fattoriali' : 'fattorialiPer', { n, m: n - d, k }),
      risposta: risultato(sopra ? valore : k * valore),
      soluzione: t(sopra ? 'fattoriali.sol' : 'fattorialiPer.sol', { n, m: n - d, k, prodotto: d === 1 ? n : `${n} \\cdot ${n - 1}`, valore: num(sopra ? valore : k * valore) }),
    };
  }),
  generatore('D29-anagrammi', 1740, (casuale) => {
    // Parole con una sola lettera ripetuta.
    const parola = scegli(casuale, t('parole').split(';'));
    const n = parola.length;
    const conteggi = new Map<string, number>();
    for (const lettera of parola) conteggi.set(lettera, (conteggi.get(lettera) ?? 0) + 1);
    const [lettera, volte] = [...conteggi].find(([, quante]) => quante > 1)!;
    const [tutti, uguali] = [fattoriale(n), fattoriale(volte)];
    return {
      testo: t('anagrammi', { parola }),
      risposta: risultato(tutti / uguali),
      soluzione: t('anagrammi.sol', { n, prodotto: discesa(n), tutti: num(tutti), lettera, volte, uguali, valore: num(tutti / uguali) }),
    };
  }),
  generatore('D29-vicini', 1830, (casuale) => {
    const n = intero(casuale, 4, 7);
    const [a, b] = mescola(casuale, t('nomi').split(';')) as [string, string];
    const separati = casuale() < 0.5;
    const [tutti, vicini] = [fattoriale(n), 2 * fattoriale(n - 1)];
    return {
      testo: t(separati ? 'separati' : 'vicini', { n, a, b }),
      risposta: risultato(separati ? tutti - vicini : vicini),
      soluzione: t(separati ? 'separati.sol' : 'vicini.sol', { n, a, b, meno: n - 1, blocco: discesa(n - 1), f: num(fattoriale(n - 1)), vicini: num(vicini), tutto: discesa(n), tutti: num(tutti), valore: num(separati ? tutti - vicini : vicini) }),
    };
  }),
  generatore('D29-libri-per-genere', 1930, (casuale) => {
    const [a, b, c] = [intero(casuale, 2, 4), intero(casuale, 2, 4), intero(casuale, 2, 4)];
    const alBordo = casuale() < 0.5;
    const ordini = alBordo ? 2 : 6;
    const [x, y, z] = [fattoriale(a), fattoriale(b), fattoriale(c)];
    return {
      testo: t(alBordo ? 'libriBordo' : 'libri', { a, b, c }),
      risposta: risultato(ordini * x * y * z),
      soluzione: t(alBordo ? 'libriBordo.sol' : 'libri.sol', { a, b, c, x, y, z, ordini, valore: num(ordini * x * y * z) }),
    };
  }),
];
