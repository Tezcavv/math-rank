import testi from '../../../content/it/dati/D28.json';
import { type Casuale, intero, mescola, scegli } from '../../domain/casuale';
import { generatore, num, risultato, testiEsercizi } from '../aiuti';
import { comeRadicale, conRadice, estrai } from './N15';
import { conMedia } from './D09';
import { totale } from './D16';

const t = testiEsercizi(testi);

const testiMedia = (dati: number[], media: number, quadrati: number[]) => ({
  somma: dati.join(' + '),
  s: 5 * media,
  media,
  scarti: dati.map((d) => d - media).join('$, $'),
  quadrati: quadrati.join(' + '),
  q: totale(quadrati),
});

export const GENERATORI_D28 = [
  generatore('D28-varianza', 1630, (casuale) => {
    const { dati, media, quadrati } = conVarianza(casuale);
    const somma = totale(quadrati);
    return {
      testo: t('varianza', { dati: dati.join('$, $') }),
      risposta: risultato(somma / 5),
      soluzione: t('varianza.sol', { ...testiMedia(dati, media, quadrati), valore: num(somma / 5) }),
    };
  }),
  generatore('D28-scarto-intero', 1730, (casuale) => {
    // Scarti che hanno somma 0 e varianza 4, un quadrato perfetto.
    const scarti = scegli(casuale, [[-3, -1, 0, 1, 3], [-1, -1, -1, -1, 4], [-4, 1, 1, 1, 1]]);
    const k = intero(casuale, 1, 4);
    const media = intero(casuale, 18, 40);
    const dati = mescola(casuale, scarti.map((s) => media + k * s));
    const quadrati = dati.map((d) => (d - media) ** 2);
    const v = totale(quadrati) / 5;
    return {
      testo: t('scarto', { dati: dati.join('$, $') }),
      risposta: risultato(Math.sqrt(v)),
      soluzione: t('scarto.sol', { ...testiMedia(dati, media, quadrati), v, valore: Math.sqrt(v) }),
    };
  }),
  generatore('D28-scarto-con-radice', 1830, (casuale) => {
    for (;;) {
      const { dati, media, quadrati } = conVarianza(casuale);
      const v = totale(quadrati) / 5;
      if (!Number.isInteger(v)) continue;
      const [k, r] = estrai(v);
      if (r === 1) continue;
      const radice = `\\sqrt{${v}}`;
      return {
        testo: t('radice', { dati: dati.join('$, $') }),
        risposta: comeRadicale(conRadice(k, r)),
        soluzione: t('radice.sol', { ...testiMedia(dati, media, quadrati), v, passaggi: k === 1 ? radice : `${radice} = \\sqrt{${k * k} \\cdot ${r}} = ${conRadice(k, r)}` }),
      };
    }
  }),
  generatore('D28-dato-in-piu', 1920, (casuale) => {
    const [n, media, u] = [intero(casuale, 4, 9), intero(casuale, 10, 40), intero(casuale, 1, 5)];
    // n·v deve essere divisibile per n + 1.
    const v = (n + 1) * u;
    return {
      testo: t('inPiu', { n, media, v }),
      risposta: risultato(n * u),
      soluzione: t('inPiu.sol', { n, media, v, p: n * v, dopo: n + 1, valore: n * u }),
    };
  }),
  generatore('D28-dati-trasformati', 1945, (casuale) => {
    const [s, k, b, media] = [intero(casuale, 2, 9), intero(casuale, 2, 5), intero(casuale, 3, 20), intero(casuale, 10, 30)];
    return {
      testo: t('trasforma', { media, s, k, b }),
      risposta: risultato((k * s) ** 2),
      soluzione: t('trasforma.sol', { s, k, b, ks: k * s, valore: (k * s) ** 2 }),
    };
  }),
];

/** Cinque dati con media intera, non tutti uguali. */
export function conVarianza(casuale: Casuale) {
  for (;;) {
    const { dati, media } = conMedia(casuale, 5, 1, 20);
    if (new Set(dati).size > 1) return { dati, media, quadrati: dati.map((d) => (d - media) ** 2) };
  }
}
