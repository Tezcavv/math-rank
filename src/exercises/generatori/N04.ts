import testi from '../../../content/it/numeri/N04.json';
import { intero, mescola, scegli, type Casuale } from '../../domain/casuale';
import { daA, generatore, mcdInteri, mcmInteri, ridotta, risultato, testiEsercizi } from '../aiuti';
import { razionale } from '../verifica/razionale';

const t = testiEsercizi(testi);

export const fraz = (a: number | string, b: number | string) => `\\frac{${a}}{${b}}`;

/** Frazione propria già ridotta, con denominatore tra 2 e massimo. */
export function propria(casuale: Casuale, massimo: number, minimo = 2): [number, number] {
  const b = intero(casuale, minimo, massimo);
  return [scegli(casuale, daA(1, b - 1).filter((a) => mcdInteri(a, b) === 1)), b];
}

export const GENERATORI_N04 = [
  generatore('N04-semplifica', 1030, (casuale) => {
    const [a, b] = propria(casuale, 12, 3);
    const m = intero(casuale, 2, 12);
    const [n, d] = [a * m, b * m];
    return {
      testo: t('semplifica', { e: fraz(n, d) }),
      risposta: ridotta(razionale(a, b)),
      soluzione: t('semplifica.sol', { a: n, b: d, m, passaggi: `${fraz(n, d)} = ${fraz(`${n} : ${m}`, `${d} : ${m}`)} = ${fraz(a, b)}` }),
    };
  }),
  generatore('N04-termine-mancante', 1070, (casuale) => {
    const [a, b] = propria(casuale, 12, 3);
    const k = intero(casuale, 2, 9);
    const sopra = casuale() < 0.5;
    const [altro, da] = sopra ? [a, b] : [b, a];
    return {
      testo: t('manca', { e: `${fraz(a, b)} = ${sopra ? fraz('x', b * k) : fraz(a * k, 'x')}` }),
      risposta: risultato(altro * k, { incognita: 'x' }),
      soluzione: t('manca.sol', { da, a: da * k, k, altro, valore: altro * k }),
    };
  }),
  generatore('N04-frazione-di', 1140, (casuale) => {
    // Numeratore almeno 2, così il testo resta corretto al plurale ("i 3/4").
    const b = intero(casuale, 3, 10);
    const a = scegli(casuale, daA(2, b - 1).filter((valore) => mcdInteri(valore, b) === 1));
    const parte = intero(casuale, 4, 25);
    const n = parte * b;
    return {
      testo: t(scegli(casuale, ['studenti', 'serbatoio', 'libro'] as const), { n, f: fraz(a, b) }),
      risposta: risultato(a * parte),
      soluzione: t('frazioneDi.sol', { n, a, b, parte, valore: a * parte }),
    };
  }),
  // Indovinando si vince una volta su tre: non adatta alla serie.
  generatore(
    'N04-confronta',
    1180,
    (casuale) => {
      const denominatori = scegli(casuale, [[2, 3, 4], [3, 4, 6], [2, 5, 10], [3, 5, 15], [4, 6, 8], [4, 5, 10], [6, 8, 12], [5, 6, 10]]);
      const m = denominatori.reduce(mcmInteri);
      const scelte: [number, number][] = [];
      for (const d of denominatori) {
        const liberi = daA(1, d - 1).filter((n) => mcdInteri(n, d) === 1 && scelte.every(([a, b]) => a * d !== b * n));
        scelte.push([scegli(casuale, liberi), d]);
      }
      const frazioni = mescola(casuale, scelte);
      const migliore = frazioni.reduce((x, y) => (x[0] * y[1] > y[0] * x[1] ? x : y));
      const [f1, f2, f3] = frazioni.map(([a, b]) => fraz(a, b)) as [string, string, string];
      const [u1, u2, u3] = frazioni.map(([a, b]) => `${fraz(a, b)} = ${fraz((a * m) / b, m)}`) as [string, string, string];
      const valore = fraz(...migliore);
      return {
        testo: t('confronta', { f1, f2, f3 }),
        risposta: { modo: 'equivalente', valore },
        soluzione: t('confronta.sol', { m, u1, u2, u3, valore }),
      };
    },
    false,
  ),
  generatore('N04-resto', 1240, (casuale) => {
    const [a, b] = propria(casuale, 10, 5);
    const parte = intero(casuale, 4, 25);
    const n = parte * b;
    return {
      testo: t(scegli(casuale, ['restoLibro', 'restoSentiero'] as const), { n, f: fraz(a, b) }),
      risposta: risultato((b - a) * parte),
      soluzione: t('resto.sol', { n, b, a, c: b - a, f: fraz(a, b), g: fraz(b - a, b), uno: fraz(b, b), parte, valore: (b - a) * parte }),
    };
  }),
  generatore('N04-inverso', 1340, (casuale) => {
    const b = intero(casuale, 3, 10);
    const a = scegli(casuale, daA(2, b - 1).filter((valore) => mcdInteri(valore, b) === 1));
    const parte = intero(casuale, 3, 25);
    return {
      testo: t(scegli(casuale, ['spesa', 'corsa'] as const), { p: a * parte, f: fraz(a, b) }),
      risposta: risultato(b * parte),
      soluzione: t('inverso.sol', { a, b, p: a * parte, parte, valore: b * parte }),
    };
  }),
  generatore('N04-doppio-inverso', 1450, (casuale) => {
    // I c/d degli a/b del totale sono n: si torna indietro due volte.
    const b = intero(casuale, 3, 8);
    const a = scegli(casuale, daA(2, b - 1).filter((valore) => mcdInteri(valore, b) === 1));
    const d = intero(casuale, 3, 7);
    const c = scegli(casuale, daA(2, d - 1).filter((valore) => mcdInteri(valore, d) === 1));
    const u = (a / mcdInteri(a, d)) * intero(casuale, 1, 4);
    const [n, gruppo] = [u * c, u * d];
    const parte = gruppo / a;
    return {
      testo: t('iscritti', { f: fraz(a, b), g: fraz(c, d), n }),
      risposta: risultato(parte * b),
      soluzione: t('iscritti.sol', { a, b, c, d, n, u, gruppo, parte, valore: parte * b }),
    };
  }),
];
