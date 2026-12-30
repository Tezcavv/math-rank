import testi from '../../../content/it/dati/D18.json';
import { intero, scegli } from '../../domain/casuale';
import { daA, generatore, mcdInteri, ridotta, risultato, testiEsercizi } from '../aiuti';
import { razionale } from '../verifica/razionale';
import { fraz } from './N04';
import { passaggi } from './D12';

const t = testiEsercizi(testi);

export const GENERATORI_D18 = [
  generatore('D18-multipli', 1040, (casuale) => {
    const [n, k] = [intero(casuale, 10, 30), intero(casuale, 2, 6)];
    const f = Math.floor(n / k);
    return {
      testo: t('multipli', { n, k }),
      risposta: ridotta(razionale(f, n)),
      soluzione: t('multipli.sol', { n, k, f, ultimo: f * k, passaggi: passaggi(f, n) }),
    };
  }),
  generatore('D18-tre-colori', 1130, (casuale) => {
    const [a, b, c] = [intero(casuale, 2, 9), intero(casuale, 2, 9), intero(casuale, 2, 9)];
    const n = a + b + c;
    return {
      testo: t('colori', { a, b, c }),
      risposta: ridotta(razionale(a + b, n)),
      soluzione: t('colori.sol', { a, b, c, f: a + b, n, passaggi: passaggi(a + b, n) }),
    };
  }),
  generatore('D18-due-condizioni', 1230, (casuale) => {
    const n = 2 * intero(casuale, 6, 15);
    const k = intero(casuale, 3, n - 5);
    const pari = casuale() < 0.5;
    const buoni = daA(k + 1, n).filter((x) => (x % 2 === 0) === pari);
    return {
      testo: t(pari ? 'pari' : 'dispari', { n, k }),
      risposta: ridotta(razionale(buoni.length, n)),
      soluzione: t('condizioni.sol', { buoni: buoni.join('$, $'), f: buoni.length, n, passaggi: passaggi(buoni.length, n) }),
    };
  }),
  generatore('D18-quante-rosse', 1330, (casuale) => {
    const q = intero(casuale, 3, 9);
    const p = scegli(casuale, daA(1, q - 1).filter((x) => mcdInteri(x, q) === 1));
    const u = intero(casuale, 2, 5);
    const blu = (q - p) * u;
    return {
      testo: t('quante', { f: fraz(p, q), blu }),
      risposta: risultato(p * u),
      soluzione: t(p === 1 ? 'quanteUna.sol' : 'quante.sol', { f: fraz(p, q), altre: fraz(q - p, q), blu, p, q, r: q - p, u, valore: p * u }),
    };
  }),
  generatore('D18-cambiare-il-sacchetto', 1430, (casuale) => {
    // Aggiungendo x rosse le rosse diventano p/q del totale: le altre sono (q-p)/q.
    const q = intero(casuale, 2, 6);
    const p = scegli(casuale, daA(1, q - 1).filter((x) => mcdInteri(x, q) === 1));
    const u = intero(casuale, 3, 7);
    const [dopo, altre] = [p * u, (q - p) * u];
    const x = intero(casuale, 1, dopo - 2);
    return {
      testo: t('cambia', { a: dopo - x, b: altre, f: fraz(p, q) }),
      risposta: risultato(x),
      soluzione: t('cambia.sol', { a: dopo - x, b: altre, f: fraz(p, q), altre: fraz(q - p, q), r: q - p, p, u, dopo, valore: x }),
    };
  }),
];
