import testi from '../../../content/it/dati/D13.json';
import { type Casuale, intero, mescola, scegli } from '../../domain/casuale';
import { generatore, mcdInteri, num, ridotta, risultato, testiEsercizi } from '../aiuti';
import { figuraLarga } from '../figure';
import { torta } from '../grafici';
import { frazioneLatex } from '../latex';
import { razionale } from '../verifica/razionale';
import { fraz } from './N04';

const t = testiEsercizi(testi);

export const GENERATORI_D13 = [
  generatore('D13-fetta-mancante', 910, (casuale) => {
    const { nomi, quote, cosa } = fette(casuale);
    const [p, q, r] = quote;
    return {
      testo: t('manca', { cosa, n: 10 * intero(casuale, 4, 60), x: nomi[2]!, a: nomi[0]!, b: nomi[1]! }),
      figura: disegna(nomi, [p, q, r], [`${p}%`, `${q}%`, '?']),
      risposta: { ...risultato(r), percentuale: true },
      soluzione: t('manca.sol', { p, q, somma: p + q, valore: r }),
    };
  }),
  generatore('D13-quante-persone', 930, (casuale) => {
    const { nomi, quote, cosa } = fette(casuale);
    const n = scegli(casuale, [20, 40, 60, 80, 100, 200, 300, 400]);
    return {
      testo: t('quante', { cosa, n, x: nomi[0]! }),
      figura: disegna(nomi, quote, quote.map((v) => `${v}%`)),
      risposta: risultato((n * quote[0]) / 100),
      soluzione: t('quante.sol', { x: nomi[0]!, p: quote[0], n, valore: num((n * quote[0]) / 100) }),
    };
  }),
  generatore('D13-frazione', 945, (casuale) => {
    const { nomi, quote, cosa } = fette(casuale);
    const p = quote[1];
    const m = mcdInteri(p, 100);
    return {
      testo: t('frazione', { cosa, n: 10 * intero(casuale, 4, 60), x: nomi[1]! }),
      figura: disegna(nomi, quote, quote.map((v) => `${v}%`)),
      risposta: ridotta(razionale(p, 100)),
      soluzione: t('frazione.sol', { p, passaggi: `${fraz(p, 100)} = ${fraz(`${p} : ${m}`, `100 : ${m}`)} = ${frazioneLatex(razionale(p, 100))}` }),
    };
  }),
  generatore('D13-dal-pezzo-al-tutto', 985, (casuale) => {
    const { nomi, quote, cosa } = fette(casuale);
    const p = quote[0];
    const n = scegli(casuale, [40, 60, 80, 100, 120, 200]);
    const parte = (n * p) / 100;
    const m = mcdInteri(p, 100);
    return {
      testo: t('tutto', { cosa, x: nomi[0]!, parte }),
      figura: disegna(nomi, quote, quote.map((v) => `${v}%`)),
      risposta: risultato(n),
      soluzione: t('tutto.sol', { p, parte, f: frazioneLatex(razionale(p, 100)), a: p / m, b: 100 / m, u: (parte * m) / p, valore: n }),
    };
  }),
];

/** Tre fette che fanno 100. */
export function fette(casuale: Casuale): { cosa: string; nomi: string[]; quote: [number, number, number] } {
  const [cosa, ...nomi] = t(scegli(casuale, ['sport', 'mezzi', 'gusti', 'mete'] as const)).split(';');
  const quote = scegli(casuale, [[50, 30, 20], [25, 45, 30], [40, 35, 25], [20, 70, 10], [60, 25, 15], [30, 30, 40], [10, 55, 35], [75, 15, 10]] as const);
  return { cosa: cosa!, nomi: mescola(casuale, nomi), quote: mescola(casuale, quote) as [number, number, number] };
}

export function disegna(nomi: string[], quote: number[], scritte: string[]) {
  const etichette = nomi.slice(0, quote.length).map((nome, i) => `${nome} ${scritte[i]!}`);
  return figuraLarga(t('fig', { dati: etichette.join(', ') }), torta(quote, etichette));
}
