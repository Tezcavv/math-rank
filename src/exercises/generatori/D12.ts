import testi from '../../../content/it/dati/D12.json';
import { intero, scegli } from '../../domain/casuale';
import { daA, generatore, mcdInteri, ridotta, risultato, testiEsercizi } from '../aiuti';
import { frazioneLatex } from '../latex';
import { razionale } from '../verifica/razionale';
import { fraz } from './N04';

const t = testiEsercizi(testi);

export const GENERATORI_D12 = [
  generatore('D12-frazione', 910, (casuale) => {
    const [a, b] = [intero(casuale, 1, 9), intero(casuale, 2, 11)];
    return {
      testo: t(a === 1 ? 'unaRossa' : 'rossa', { a, b }),
      risposta: ridotta(razionale(a, a + b)),
      soluzione: t('rossa.sol', { a, b, n: a + b, passaggi: passaggi(a, a + b) }),
    };
  }),
  generatore('D12-ruota', 930, (casuale) => {
    const n = scegli(casuale, [6, 8, 10, 12, 15, 20]);
    const k = intero(casuale, 1, n - 2);
    return {
      testo: t('ruota', { n, k }),
      risposta: ridotta(razionale(n - k, n)),
      soluzione: t('ruota.sol', { n, k, f: n - k, passaggi: passaggi(n - k, n) }),
    };
  }),
  generatore('D12-quante-rosse', 965, (casuale) => {
    const b = intero(casuale, 2, 8);
    const a = scegli(casuale, daA(1, b - 1).filter((x) => mcdInteri(x, b) === 1));
    const k = intero(casuale, 2, 6);
    return {
      testo: t('quante', { f: fraz(a, b), n: b * k }),
      risposta: risultato(a * k),
      soluzione: t('quante.sol', { f: fraz(a, b), n: b * k, a, b, k, valore: a * k }),
    };
  }),
  generatore('D12-aggiungere', 985, (casuale) => {
    const [a, n] = [intero(casuale, 1, 6), intero(casuale, 8, 20)];
    const b = n - a;
    // Aggiungendo x rosse la probabilità diventa 1/2: tante rosse quante blu.
    return {
      testo: t(a === 1 ? 'aggiungiUna' : 'aggiungi', { n, a }),
      risposta: risultato(b - a),
      soluzione: t('aggiungi.sol', { n, a, b, valore: b - a }),
    };
  }),
];

/** La frazione di partenza e, se si può semplificare, quella ridotta. */
export function passaggi(a: number, b: number): string {
  const m = mcdInteri(a, b);
  return m === 1 ? fraz(a, b) : `${fraz(a, b)} = ${fraz(`${a} : ${m}`, `${b} : ${m}`)} = ${frazioneLatex(razionale(a, b))}`;
}
