import testi from '../../../content/it/dati/D25.json';
import { type Casuale, intero, mescola, scegli } from '../../domain/casuale';
import { daA, generatore, num, risultato, testiEsercizi } from '../aiuti';
import { figuraLarga } from '../figure';
import { scatole } from '../grafici';

const t = testiEsercizi(testi);

export const GENERATORI_D25 = [
  generatore('D25-leggi-la-scatola', 1530, (casuale) => {
    const valori = scatola(casuale);
    const [, q1, , q3] = valori;
    return {
      testo: t('leggi', { luogo: scegli(casuale, t('luoghi').split(';')), cosa: scegli(casuale, t('cose').split(';')) }),
      figura: disegna(valori),
      risposta: risultato(q3 - q1),
      soluzione: t('leggi.sol', { q1, q3, valore: q3 - q1 }),
    };
  }),
  generatore('D25-dai-dati', 1630, (casuale) => {
    const dati = mescola(casuale, daA(1, 30)).slice(0, 8).toSorted((a, b) => a - b);
    const [, b, c, , , f, g] = dati as [number, number, number, number, number, number, number, number];
    const [q1, q3] = [(b + c) / 2, (f + g) / 2];
    return {
      testo: t('dati', { dati: mescola(casuale, dati).join('$, $') }),
      risposta: risultato(q3 - q1),
      soluzione: t('dati.sol', { ordinati: dati.join('$, $'), b, c, f, g, q1: num(q1), q3: num(q3), valore: num(q3 - q1) }),
    };
  }),
  generatore('D25-quanti-dati', 1730, (casuale) => {
    const valori = scatola(casuale);
    const n = 40 * intero(casuale, 2, 15);
    const caso = scegli(casuale, ['sopraQ1', 'sopraQ3', 'traQuartili', 'sottoQ3'] as const);
    const [min, q1, , q3, max] = valori;
    const quarti = { sopraQ1: 3, sopraQ3: 1, traQuartili: 2, sottoQ3: 3 }[caso];
    return {
      testo: `${t('quanti', { n })} ${t(caso, { min, q1, q3, max })}`,
      figura: disegna(valori),
      risposta: risultato((n * quarti) / 4),
      soluzione: t('quanti.sol', { n, quarti, u: n / 4, parte: t(`${caso}.sol`, { q1, q3 }), valore: (n * quarti) / 4 }),
    };
  }),
  generatore('D25-valori-anomali', 1830, (casuale) => {
    const q1 = intero(casuale, 10, 40);
    const d = 2 * intero(casuale, 2, 12);
    const alto = casuale() < 0.5;
    const valore = alto ? q1 + d + 1.5 * d : q1 - 1.5 * d;
    return {
      testo: t(alto ? 'anomaliSopra' : 'anomaliSotto', { q1, q3: q1 + d }),
      risposta: risultato(valore),
      soluzione: t(alto ? 'anomaliSopra.sol' : 'anomaliSotto.sol', { q1, q3: q1 + d, d, passo: 1.5 * d, valore }),
    };
  }),
  generatore('D25-dato-mancante', 1930, (casuale) => {
    const [a, b, c, d, e] = [2, 3, 4, 3, 2].reduce<number[]>((lista, passo) => [...lista, (lista.at(-1) ?? 0) + intero(casuale, 1, passo)], []) as [number, number, number, number, number];
    const f = e + intero(casuale, 1, 4);
    const x = f + 2 * intero(casuale, 1, 4) - ((b + c) % 2);
    const h = x + intero(casuale, 1, 6);
    const scarto = (f + x) / 2 - (b + c) / 2;
    return {
      testo: t('manca', { a, b, c, d, e, f, h, scarto: num(scarto) }),
      risposta: risultato(x, { incognita: 'x' }),
      soluzione: t('manca.sol', { b, c, f, q1: num((b + c) / 2), q3: num((f + x) / 2), scarto: num(scarto), doppio: f + x, valore: x }),
    };
  }),
];

type Cinque = [number, number, number, number, number];

/** Minimo, quartili e massimo, tutti su valori facili da leggere. */
export function scatola(casuale: Casuale): Cinque {
  const passi = Array.from({ length: 4 }, () => intero(casuale, 1, 4));
  const inizio = intero(casuale, 0, 6);
  return passi.reduce<number[]>((lista, passo) => [...lista, lista.at(-1)! + passo], [inizio]).map((v) => v * 5) as Cinque;
}

export function disegna(valori: Cinque) {
  const [min, q1, mediana, q3, max] = valori;
  const da = Math.floor(min / 10) * 10;
  const a = Math.ceil(max / 10) * 10;
  return figuraLarga(t('fig', { min, q1, mediana, q3, max }), scatole([{ nome: '', valori }], da, a, a - da > 60 ? 20 : 10));
}
