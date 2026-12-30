import testi from '../../../content/it/dati/D33.json';
import { intero, mescola, scegli } from '../../domain/casuale';
import { daA, generatore, num, ridotta, risultato, testiEsercizi } from '../aiuti';
import { frazioneLatex } from '../latex';
import { razionale } from '../verifica/razionale';
import { fraz } from './N04';
import { totale } from './D16';
import { conVarianza } from './D28';

const t = testiEsercizi(testi);

export const GENERATORI_D33 = [
  generatore('D33-vicini-per-caso', 1950, (casuale) => {
    const n = intero(casuale, 4, 12);
    const [a, b] = mescola(casuale, t('nomi').split(';')) as [string, string];
    const separati = casuale() < 0.5;
    const vicini = razionale(2, n);
    return {
      testo: t(separati ? 'separati' : 'vicini', { n, a, b }),
      risposta: ridotta(separati ? razionale(n - 2, n) : vicini),
      soluzione: `${t('vicini.sol', { n, a, b, coppie: n * (n - 1), meno: n - 1, belle: 2 * (n - 1) })}\n\n${
        separati
          ? t('separati.sol', { conto: `1 - ${frazioneLatex(vicini)} = ${frazioneLatex(razionale(n - 2, n))}`, prima: `${fraz(2 * (n - 1), n * (n - 1))} = ${frazioneLatex(vicini)}` })
          : `$${fraz(2 * (n - 1), n * (n - 1))} = ${frazioneLatex(vicini)}$`
      }`,
    };
  }),
  generatore('D33-codice-senza-ripetizioni', 1960, (casuale) => {
    const [n, k] = [intero(casuale, 4, 12), scegli(casuale, [2, 3, 4])];
    const favorevoli = daA(0, k - 1).reduce((p, i) => p * (n - i), 1);
    const f = razionale(favorevoli, n ** k);
    return {
      testo: t('codice', { n, k, dove: scegli(casuale, t('dove').split(';')) }),
      risposta: ridotta(f),
      soluzione: t('codice.sol', { n, k, tutti: num(n ** k), prodotto: daA(0, k - 1).map((i) => n - i).join(' \\cdot '), buoni: num(favorevoli), passaggi: `${fraz(favorevoli, n ** k)} = ${frazioneLatex(f)}` }),
    };
  }),
  generatore('D33-dato-mancante-e-varianza', 1970, (casuale) => {
    const { dati, media, quadrati } = conVarianza(casuale);
    const [x, ...altri] = dati as [number, number, number, number, number];
    const [somma, q] = [totale(altri), totale(quadrati)];
    return {
      testo: t('manca', { dati: altri.join('$, $'), media }),
      risposta: risultato(q / 5),
      soluzione: t('manca.sol', { media, tutto: 5 * media, somma, x, scarti: dati.map((d) => d - media).join('$, $'), quadrati: quadrati.join(' + '), q, valore: num(q / 5) }),
    };
  }),
  generatore('D33-gioco-con-due-palline', 1985, (casuale) => {
    // Si vince pescando due rosse: il premio rende il gioco equo.
    const [r, b] = scegli(casuale, daA(2, 6).flatMap((x) => daA(2, 9).map((y) => [x, y] as const)));
    const n = r + b;
    const p = razionale(r * (r - 1), n * (n - 1));
    const costo = Number(p.n) * scegli(casuale, Number(p.n) > 4 ? [1] : [1, 2]);
    const premio = (costo * Number(p.d)) / Number(p.n);
    return {
      testo: t(costo === 1 ? 'giocoUno' : 'gioco', { r, b, costo }),
      risposta: risultato(premio),
      soluzione: t('gioco.sol', { passaggi: `${fraz(r, n)} \\cdot ${fraz(r - 1, n - 1)} = ${frazioneLatex(p)}`, p: frazioneLatex(p), costo, valore: premio }),
    };
  }),
];
