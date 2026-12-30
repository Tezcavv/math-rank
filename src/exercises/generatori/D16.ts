import testi from '../../../content/it/dati/D16.json';
import { intero, mescola, scegli } from '../../domain/casuale';
import { daA, generatore, num, risultato, testiEsercizi } from '../aiuti';

const t = testiEsercizi(testi);

export const totale = (dati: number[]) => dati.reduce((somma, dato) => somma + dato, 0);

export const GENERATORI_D16 = [
  generatore('D16-media', 1025, (casuale) => {
    const dati = Array.from({ length: 5 }, () => intero(casuale, 2, 20));
    const somma = totale(dati);
    return {
      testo: t('media', { dati: dati.join('$, $') }),
      risposta: risultato(somma / 5),
      soluzione: t('media.sol', { somma: dati.join(' + '), s: somma, valore: num(somma / 5) }),
    };
  }),
  generatore('D16-mediana', 1060, (casuale) => {
    const n = scegli(casuale, [5, 7]);
    const ordinati = mescola(casuale, daA(1, 20)).slice(0, n).toSorted((a, b) => a - b);
    const meta = (n - 1) / 2;
    return {
      testo: t('mediana', { dati: mescola(casuale, ordinati).join('$, $') }),
      risposta: risultato(ordinati[meta]!),
      soluzione: t('mediana.sol', { ordinati: ordinati.join('$, $'), n, meta, posto: meta + 1, valore: ordinati[meta]! }),
    };
  }),
  generatore('D16-mediana-pari', 1130, (casuale) => {
    const n = scegli(casuale, [4, 6]);
    const ordinati = mescola(casuale, daA(1, 24)).slice(0, n).toSorted((a, b) => a - b);
    const [a, b] = [ordinati[n / 2 - 1]!, ordinati[n / 2]!];
    return {
      testo: t('mediana', { dati: mescola(casuale, ordinati).join('$, $') }),
      risposta: risultato((a + b) / 2),
      soluzione: t('pari.sol', { ordinati: ordinati.join('$, $'), n, a, b, valore: num((a + b) / 2) }),
    };
  }),
  generatore('D16-dato-fuori-misura', 1230, (casuale) => {
    const m = intero(casuale, 6, 12);
    const [a, b, c, d] = [m - intero(casuale, 2, 4), m - 1, m + 1, m + intero(casuale, 2, 3)];
    const media = m + intero(casuale, 3, 8);
    const grande = 5 * media - a - b - c - d;
    // I cinque dati ordinati sono a, b, c, d e quello fuori misura: la mediana è c.
    const dati = [a, b, c, d, grande];
    return {
      testo: t('fuori', { dati: mescola(casuale, dati).join('$, $') }),
      risposta: risultato(media - c),
      soluzione: t('fuori.sol', { somma: dati.join(' + '), s: 5 * media, media, ordinati: dati.join('$, $'), mediana: c, valore: media - c }),
    };
  }),
  generatore('D16-mediana-nota', 1330, (casuale) => {
    const [a, b] = [intero(casuale, 1, 4), intero(casuale, 5, 8)];
    const c = intero(casuale, 9, 14);
    const x = c + 2 * intero(casuale, 1, 4);
    const [d, e] = [x + intero(casuale, 1, 4), x + intero(casuale, 5, 9)];
    return {
      testo: t('nota', { a, b, c, d, e, m: (c + x) / 2 }),
      risposta: risultato(x, { incognita: 'x' }),
      soluzione: t('nota.sol', { c, m: (c + x) / 2, doppio: c + x, valore: x }),
    };
  }),
  generatore('D16-togliere-un-dato', 1430, (casuale) => {
    const [n, nuova, scende] = [intero(casuale, 5, 10), intero(casuale, 5, 14), intero(casuale, 1, 3)];
    const media = nuova + scende;
    const tolto = n * media - (n - 1) * nuova;
    return {
      testo: t('togli', { n, media, nuova }),
      risposta: risultato(tolto),
      soluzione: t('togli.sol', { n, media, nuova, meno: n - 1, p: n * media, q: (n - 1) * nuova, valore: tolto }),
    };
  }),
];
