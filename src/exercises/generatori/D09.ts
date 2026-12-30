import testi from '../../../content/it/dati/D09.json';
import { type Casuale, intero, mescola, scegli } from '../../domain/casuale';
import { daA, generatore, risultato, testiEsercizi } from '../aiuti';

const t = testiEsercizi(testi);

export const GENERATORI_D09 = [
  generatore('D09-moda', 805, (casuale) => {
    const [moda, x, y, z] = mescola(casuale, daA(2, 12)) as [number, number, number, number];
    const dati = mescola(casuale, [moda, moda, moda, x, x, y, z]);
    return {
      testo: t('moda', { dati: dati.join('$, $') }),
      risposta: risultato(moda),
      soluzione: t('moda.sol', { moda }),
    };
  }, false),
  generatore('D09-media', 820, (casuale) => {
    const { dati, media } = conMedia(casuale, 4);
    const [a, b, c, d] = dati as [number, number, number, number];
    return {
      testo: t(scegli(casuale, ['mediaGol', 'mediaLibri'] as const), { a, b, c, d }),
      risposta: risultato(media),
      soluzione: t('media.sol', { a, b, c, d, somma: 4 * media, valore: media }),
    };
  }),
  generatore('D09-totale-dalla-media', 840, (casuale) => {
    const [n, media] = [intero(casuale, 3, 9), intero(casuale, 4, 15)];
    return {
      testo: t('totale', { n, media }),
      risposta: risultato(n * media),
      soluzione: t('totale.sol', { n, media, valore: n * media }),
    };
  }),
  generatore('D09-dato-mancante', 875, (casuale) => {
    const { dati, media } = conMedia(casuale, 4);
    const [a, b, c, d] = dati as [number, number, number, number];
    return {
      testo: t('manca', { a, b, c, media }),
      risposta: risultato(d),
      soluzione: t('manca.sol', { a, b, c, media, somma: 4 * media, p: a + b + c, valore: d }),
    };
  }),
  generatore('D09-media-che-cambia', 950, (casuale) => {
    const [n, media, sale] = [intero(casuale, 3, 7), intero(casuale, 5, 12), intero(casuale, 1, 2)];
    const nuovo = (n + 1) * (media + sale) - n * media;
    return {
      testo: t('cambia', { n, media, nuova: media + sale }),
      risposta: risultato(nuovo),
      soluzione: t('cambia.sol', { n, media, p: n * media, dopo: n + 1, nuova: media + sale, q: (n + 1) * (media + sale), valore: nuovo }),
    };
  }),
];

/** Numeri interi non tutti uguali con la media intera. */
export function conMedia(casuale: Casuale, quanti: number, minimo = 2, massimo = 14): { dati: number[]; media: number } {
  const media = intero(casuale, minimo + 3, massimo - 3);
  const dati = Array.from({ length: quanti }, () => media);
  // Si sposta la stessa quantità da un numero a un altro: la somma non cambia.
  for (let i = 0; i < quanti; i++) {
    const j = (i + 1) % quanti;
    const d = Math.min(intero(casuale, i === 0 ? 1 : 0, 3), dati[i]! - minimo, massimo - dati[j]!);
    dati[i] = dati[i]! - d;
    dati[j] = dati[j]! + d;
  }
  return { dati, media };
}
