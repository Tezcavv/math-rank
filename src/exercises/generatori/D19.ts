import testi from '../../../content/it/dati/D19.json';
import { type Casuale, intero, mescola, scegli } from '../../domain/casuale';
import { daA, generatore, num, risultato, testiEsercizi } from '../aiuti';
import { figuraLarga } from '../figure';
import { tabella } from '../grafici';
import { totale } from './D16';

const t = testiEsercizi(testi);

/** Due gruppi diversi con medie diverse e media complessiva con al massimo un decimale: [persone, media, persone, media]. */
const GRUPPI = [10, 12, 15, 20, 24, 30].flatMap((n) =>
  [10, 15, 18, 20, 25].flatMap((m) =>
    daA(4, 12).flatMap((a) => daA(4, 12).filter((b) => n !== m && a !== b && (10 * (n * a + m * b)) % (n + m) === 0).map((b) => [n, a, m, b] as const)),
  ),
);

export const GENERATORI_D19 = [
  generatore('D19-tabella', 1130, (casuale) => {
    const { voti, volte, n, somma } = conMediaPesata(casuale, true);
    return {
      testo: t('tabella', { n, luogo: scegli(casuale, t('luoghi').split(';')) }),
      figura: figuraLarga(
        t('tabella.fig', { dati: voti.map((v, i) => t('voto', { v, f: volte[i]! })).join(', ') }),
        tabella([[t('rigaVoto'), ...voti.map(String)], [t('rigaVolte'), ...volte.map(String)]]),
      ),
      risposta: risultato(somma / n),
      soluzione: t('tabella.sol', { conti: voti.map((v, i) => `${v} \\cdot ${volte[i]!}`).join(' + '), somma, volte: volte.join(' + '), n, valore: num(somma / n) }),
    };
  }),
  generatore('D19-pesi', 1230, (casuale) => {
    const { voti, volte, n, somma } = conMediaPesata(casuale, false);
    const [a, b, c] = voti as [number, number, number];
    const [p, q, r] = volte as [number, number, number];
    return {
      testo: t('pesi', { a, b, c, p, q, r }),
      risposta: risultato(somma / n),
      soluzione: t('pesi.sol', { a, b, c, p, q, r, somma, n, valore: num(somma / n) }),
    };
  }),
  generatore('D19-due-gruppi', 1330, (casuale) => {
    const [n, a, m, b] = scegli(casuale, GRUPPI);
    const somma = n * a + m * b;
    return {
      testo: t('gruppi', { n, a, m, b }),
      risposta: risultato(somma / (n + m)),
      soluzione: t('gruppi.sol', { n, a, m, b, p: n * a, q: m * b, somma, tot: n + m, valore: num(somma / (n + m)) }),
    };
  }),
  generatore('D19-voto-che-serve', 1430, (casuale) => {
    const [peso, media] = [intero(casuale, 2, 4), intero(casuale, 6, 8)];
    const n = intero(casuale, 2, 4);
    // L'esame conta "peso" volte: serve un voto intero tra 4 e 10.
    const [fatta, serve] = scegli(
      casuale,
      daA(4, 10).flatMap((voto) => {
        const altri = media * (n + peso) - voto * peso;
        return voto !== media && altri % n === 0 && altri / n >= 4 && altri / n <= 10 ? [[altri / n, voto] as const] : [];
      }).concat([[media, media]]),
    );
    return {
      testo: t('serve', { n, fatta, peso, media }),
      risposta: risultato(serve),
      soluzione: t('serve.sol', { n, fatta, peso, media, tot: n + peso, p: media * (n + peso), q: n * fatta, d: media * (n + peso) - n * fatta, valore: serve }),
    };
  }),
];

/** Tre valori con un peso ciascuno; la media pesata ha al massimo un decimale. Con quattro, i valori sono quattro. */
export function conMediaPesata(casuale: Casuale, quattro: boolean) {
  for (;;) {
    const quanti = quattro ? 4 : 3;
    const primo = intero(casuale, 4, 7);
    const voti = quattro ? daA(primo, primo + 3) : mescola(casuale, daA(4, 10)).slice(0, quanti);
    const volte = voti.map(() => intero(casuale, quattro ? 2 : 1, quattro ? 9 : 5));
    const n = totale(volte);
    const somma = totale(voti.map((v, i) => v * volte[i]!));
    if ((10 * somma) % n === 0 && new Set(volte).size > 1) return { voti, volte, n, somma };
  }
}
