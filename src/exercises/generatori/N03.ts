import testi from '../../../content/it/numeri/N03.json';
import { intero, scegli, type Casuale } from '../../domain/casuale';
import { generatore, inForma, mcdInteri, mcmInteri, risultato, testiEsercizi } from '../aiuti';

const t = testiEsercizi(testi);

/** Fattori primi in ordine crescente: 12 diventa [2, 2, 3]. */
export function fattoriPrimi(n: number): number[] {
  for (let d = 2; d * d <= n; d++) if (n % d === 0) return [d, ...fattoriPrimi(n / d)];
  return n > 1 ? [n] : [];
}

/** 12 diventa 2^{2} \cdot 3. */
export function scomposizione(n: number): string {
  const fattori = fattoriPrimi(n);
  const potenze = [...new Set(fattori)].map((primo) => {
    const esponente = fattori.filter((fattore) => fattore === primo).length;
    return esponente === 1 ? String(primo) : `${primo}^{${esponente}}`;
  });
  return potenze.join(' \\cdot ') || '1';
}

/** Due numeri diversi con un divisore comune, nessuno multiplo dell'altro. */
function coppia(casuale: Casuale, massimoComune: number): [number, number] {
  const comune = intero(casuale, 2, massimoComune);
  const [p, q] = scegli(casuale, [[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [5, 6], [2, 7], [3, 7], [5, 3], [5, 2], [4, 3], [7, 4]] as const);
  return [comune * p, comune * q];
}

const soluzioneMcd = (a: number, b: number) =>
  t('mcd.sol', { a, b, fa: scomposizione(a), fb: scomposizione(b), conto: scomposizione(mcdInteri(a, b)), valore: mcdInteri(a, b) });
const soluzioneMcm = (a: number, b: number) =>
  t('mcm.sol', { a, b, fa: scomposizione(a), fb: scomposizione(b), conto: scomposizione(mcmInteri(a, b)), valore: mcmInteri(a, b) });

export const GENERATORI_N03 = [
  generatore('N03-scomponi', 1030, (casuale) => {
    let n = 1;
    let quanti = 0;
    const obiettivo = intero(casuale, 3, 5);
    while (quanti < obiettivo) {
      const primo = scegli(casuale, [2, 2, 2, 3, 3, 5, 7]);
      if (n * primo > 400) break;
      n *= primo;
      quanti++;
    }
    const risposta = scomposizione(n);
    return {
      testo: t('scomponi', { n }),
      risposta: inForma(risposta, { tipo: 'fattori-primi' }),
      soluzione: t('scomponi.sol', { n, fattori: fattoriPrimi(n).join(' \\cdot '), risposta }),
    };
  }),
  generatore('N03-mcd', 1070, (casuale) => {
    const [a, b] = coppia(casuale, 18);
    return { testo: t('mcd', { a, b }), risposta: risultato(mcdInteri(a, b)), soluzione: soluzioneMcd(a, b) };
  }),
  generatore('N03-mcm', 1150, (casuale) => {
    const [a, b] = coppia(casuale, 12);
    return { testo: t('mcm', { a, b }), risposta: risultato(mcmInteri(a, b)), soluzione: soluzioneMcm(a, b) };
  }),
  generatore('N03-problema', 1250, (casuale) => {
    const [a, b] = coppia(casuale, 12);
    const contesto = scegli(casuale, ['autobus', 'luci', 'sacchetti', 'nastri'] as const);
    const conMcm = contesto === 'autobus' || contesto === 'luci';
    return {
      testo: t(contesto, { a, b }),
      risposta: risultato(conMcm ? mcmInteri(a, b) : mcdInteri(a, b)),
      soluzione: conMcm
        ? `${t('problemaMcm')}\n\n${soluzioneMcm(a, b)}`
        : `${t('problemaMcd')}\n\n${soluzioneMcd(a, b)}`,
    };
  }),
  generatore('N03-inverso', 1350, (casuale) => {
    const [a, b] = coppia(casuale, 15);
    const [mcd, mcm] = [mcdInteri(a, b), mcmInteri(a, b)];
    return {
      testo: t('inverso', { a, mcd, mcm }),
      risposta: risultato(b),
      soluzione: t('inverso.sol', { a, mcd, mcm, prodotto: mcd * mcm, b }),
    };
  }),
  generatore('N03-tre-autobus', 1440, (casuale) => {
    const comune = intero(casuale, 2, 6);
    const [a, b, c] = scegli(casuale, [[2, 3, 4], [3, 4, 6], [2, 3, 5], [4, 5, 10], [3, 4, 8], [2, 5, 6], [4, 6, 9], [3, 5, 6]] as const).map(
      (numero) => numero * comune,
    ) as [number, number, number];
    const mcm = mcmInteri(mcmInteri(a, b), c);
    return {
      testo: t('treAutobus', { a, b, c }),
      risposta: risultato(mcm / a),
      soluzione: t('treAutobus.sol', {
        a, b, c, fa: scomposizione(a), fb: scomposizione(b), fc: scomposizione(c), conto: scomposizione(mcm), mcm, valore: mcm / a,
      }),
    };
  }),
];
