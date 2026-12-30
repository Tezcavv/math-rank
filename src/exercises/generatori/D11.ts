import testi from '../../../content/it/dati/D11.json';
import { type Casuale, intero, mescola, scegli } from '../../domain/casuale';
import { daA, generatore, risultato, testiEsercizi } from '../aiuti';
import { figuraLarga } from '../figure';
import { linee } from '../grafici';
import { conMedia } from './D09';

const t = testiEsercizi(testi);

const elencoOre = (nomi: string[], valori: number[]) => nomi.map((nome, i) => `${nome}: ${valori[i]!}`).join(', ');

export const GENERATORI_D11 = [
  generatore('D11-differenza', 910, (casuale) => {
    const { nomi, valori, figura, base } = grafico(casuale);
    const i = intero(casuale, 0, 2);
    const j = intero(casuale, i + 1, 4);
    const [a, b] = [valori[i]!, valori[j]!];
    const sale = b > a;
    return {
      testo: `${base} ${t(sale ? 'aumento' : 'calo', { da: nomi[i]!, a: nomi[j]! })}`,
      figura,
      risposta: risultato(Math.abs(a - b)),
      soluzione: t('differenza.sol', { da: nomi[i]!, a: nomi[j]!, x: a, y: b, maggiore: Math.max(a, b), minore: Math.min(a, b), valore: Math.abs(a - b) }),
    };
  }),
  generatore('D11-aumento-maggiore', 940, (casuale) => {
    const { nomi, valori, figura, base } = grafico(casuale);
    const aumenti = valori.slice(1).map((v, i) => v - valori[i]!);
    const valore = Math.max(...aumenti);
    const i = aumenti.indexOf(valore);
    return {
      testo: `${base} ${t('maggiore')}`,
      figura,
      risposta: risultato(valore),
      soluzione: t('maggiore.sol', { da: nomi[i]!, a: nomi[i + 1]!, x: valori[i]!, y: valori[i + 1]!, valore }),
    };
  }),
  generatore('D11-a-meta', 960, (casuale) => {
    const [x, y] = [intero(casuale, 4, 14), intero(casuale, 4, 14)];
    const [a, b] = [Math.min(x, y), Math.max(x, y) + 2 + ((x + y) % 2)];
    const ora = intero(casuale, 6, 14);
    const valori = [a, b, b + 1, b - 1];
    const nomi = valori.map((_, i) => String(ora + 2 * i));
    return {
      testo: t('meta', { luogo: scegli(casuale, t('luoghi').split(';')), da: ora, a: ora + 2, mezzo: ora + 1 }),
      figura: figuraLarga(t('meta.fig', { dati: elencoOre(nomi, valori) }), linee(nomi, valori, 5)),
      risposta: risultato((a + b) / 2),
      soluzione: t('meta.sol', { a, b, d: b - a, m: (b - a) / 2, valore: (a + b) / 2 }),
    };
  }),
  generatore('D11-media-della-settimana', 975, (casuale) => {
    const { dati, media } = conMedia(casuale, 5, 4, 20);
    const nomi = t('giorni').split(';');
    const [a, b, c, d, e] = dati as [number, number, number, number, number];
    return {
      testo: t('media', { luogo: scegli(casuale, t('luoghi').split(';')), cosa: t(scegli(casuale, ['gradi', 'libri', 'visite'] as const)) }),
      figura: figuraLarga(t('fig', { dati: elencoOre(nomi, dati) }), linee(nomi, dati, 5)),
      risposta: risultato(media),
      soluzione: t('media.sol', { a, b, c, d, e, somma: 5 * media, valore: media }),
    };
  }),
];

/** Cinque giorni, con valori sempre diversi da un giorno al successivo e almeno un aumento. */
function grafico(casuale: Casuale) {
  const nomi = t('giorni').split(';');
  const valori = mescola(casuale, daA(1, 8)).slice(0, 5).map((v) => v * 5);
  if (valori.every((v, i) => i === 0 || v < valori[i - 1]!)) valori.reverse();
  return {
    nomi,
    valori,
    base: t('base', { luogo: scegli(casuale, t('luoghi').split(';')), cosa: t(scegli(casuale, ['visite', 'libri', 'gelati'] as const)) }),
    figura: figuraLarga(t('fig', { dati: elencoOre(nomi, valori) }), linee(nomi, valori, 5)),
  };
}
