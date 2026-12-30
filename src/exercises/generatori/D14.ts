import testi from '../../../content/it/dati/D14.json';
import { intero, scegli } from '../../domain/casuale';
import { generatore, ridotta, risultato, testiEsercizi } from '../aiuti';
import { figuraLarga } from '../figure';
import { barre, tabella } from '../grafici';
import { razionale } from '../verifica/razionale';
import { elenco } from './D02';
import { amici } from './D04';
import { conMedia } from './D09';
import { passaggi } from './D12';
import { disegna, fette } from './D13';

const t = testiEsercizi(testi);

export const GENERATORI_D14 = [
  generatore('D14-grafico-e-media', 950, (casuale) => {
    const { dati, media } = conMedia(casuale, 5, 2, 14);
    const nomi = t('giorni').split(';');
    const mostrati = dati.slice(0, 4);
    const [a, b, c, d] = mostrati as [number, number, number, number];
    return {
      testo: t('media', { chi: scegli(casuale, t('nomi').split(';')), media }),
      figura: figuraLarga(t('media.fig', { dati: elenco(nomi.slice(0, 4), mostrati) }), barre(nomi.slice(0, 4), mostrati, 2)),
      risposta: risultato(dati[4]!),
      soluzione: t('media.sol', { a, b, c, d, media, tutto: 5 * media, p: a + b + c + d, valore: dati[4]! }),
    };
  }),
  generatore('D14-torta-e-confronto', 960, (casuale) => {
    const { cosa, nomi, quote } = fette(casuale);
    const n = scegli(casuale, [100, 200, 300, 400, 500, 600]);
    const [i, j] = quote[0] >= quote[1] ? [0, 1] : [1, 0];
    // Con due fette uguali non ci sarebbe niente da confrontare: si usa la terza.
    const [x, y] = quote[0] === quote[1] ? (quote[2] > quote[0] ? [2, 0] : [0, 2]) : [i, j];
    const [p, q] = [quote[x]!, quote[y]!];
    return {
      testo: t('torta', { cosa, n, x: nomi[x]!, y: nomi[y]! }),
      figura: disegna(nomi, quote, quote.map((v) => `${v}%`)),
      risposta: risultato((n * (p - q)) / 100),
      soluzione: t('torta.sol', { p, q, d: p - q, n, valore: (n * (p - q)) / 100 }),
    };
  }),
  generatore('D14-combinazioni-e-probabilita', 975, (casuale) => {
    const [a, b] = [intero(casuale, 3, 8), intero(casuale, 3, 8)];
    const k = intero(casuale, 2, b - 1);
    return {
      testo: t('vestiti', { a, b, k }),
      risposta: ridotta(razionale(k, a * b)),
      soluzione: t('vestiti.sol', { a, b, k, n: a * b, passaggi: passaggi(k, a * b) }),
    };
  }),
  generatore('D14-tabella-e-probabilita', 990, (casuale) => {
    const { nomi, cose, celle, base } = amici(casuale, 9);
    const i = intero(casuale, 0, 2);
    const [x, y] = [celle[0]![i]!, celle[1]![i]!];
    const n = celle.flat().reduce((s, v) => s + v, 0);
    const dati = nomi.map((nome, r) => `${nome}: ${elenco(cose, celle[r]!)}`).join('; ');
    return {
      testo: `${base} ${t('tabella', { cosa: cose[i]! })}`,
      figura: figuraLarga(t('tabella.fig', { dati }), tabella([['', ...cose], ...nomi.map((nome, r) => [nome, ...celle[r]!.map(String)])])),
      risposta: ridotta(razionale(x + y, n)),
      soluzione: t('tabella.sol', { cosa: cose[i]!, x, y, p: x + y, somma: celle.flat().join(' + '), n, passaggi: passaggi(x + y, n) }),
    };
  }),
];
