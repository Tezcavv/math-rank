import testi from '../../../content/it/dati/D04.json';
import { type Casuale, intero, mescola, scegli } from '../../domain/casuale';
import { generatore, risultato, testiEsercizi } from '../aiuti';
import { figuraLarga } from '../figure';
import { tabella } from '../grafici';

const t = testiEsercizi(testi);

export const GENERATORI_D04 = [
  generatore('D04-riga', 620, (casuale) => {
    const { nomi, cose, celle, base } = amici(casuale);
    const [a, b, c] = celle[1] as [number, number, number];
    return {
      testo: `${base} ${t('riga', { chi: nomi[1]! })}`,
      figura: disegna(nomi, cose, celle),
      risposta: risultato(a + b + c),
      soluzione: t('riga.sol', { chi: nomi[1]!, a, b, c, p: a + b, valore: a + b + c }),
    };
  }),
  generatore('D04-colonna', 635, (casuale) => {
    const { nomi, cose, celle, base } = amici(casuale);
    const i = intero(casuale, 0, 2);
    const [a, b] = [celle[0]![i]!, celle[1]![i]!];
    return {
      testo: `${base} ${t('colonna', { cosa: cose[i]! })}`,
      figura: disegna(nomi, cose, celle),
      risposta: risultato(a + b),
      soluzione: t('colonna.sol', { cosa: cose[i]!, a, b, valore: a + b }),
    };
  }),
  generatore('D04-casella-vuota', 665, (casuale) => {
    const { nomi, cose, celle, base } = amici(casuale);
    const [a, b, c] = celle[0] as [number, number, number];
    const n = a + b + c;
    return {
      testo: `${base} ${t('vuota', { chi: nomi[0]!, cosa: cose[2]!, n })}`,
      figura: disegna(nomi, cose, [[a, b, '?'], celle[1]!]),
      risposta: risultato(c),
      soluzione: t('vuota.sol', { chi: nomi[0]!, n, a, b, p: a + b, valore: c }),
    };
  }),
  generatore('D04-totali', 740, (casuale) => {
    const { nomi, cose, celle, base } = amici(casuale);
    const [prima, seconda] = celle as [number[], number[]];
    const somma = (riga: number[]) => riga.reduce((x, y) => x + y, 0);
    const [p, q] = [somma(prima), somma(seconda)];
    const colonna = prima[1]! + seconda[1]!;
    return {
      testo: `${base} ${t('totali', { n: p + q, chi: nomi[0]!, altro: nomi[1]! })}`,
      figura: disegna(nomi, cose, [prima, seconda.map(() => '?')]),
      risposta: risultato(q),
      soluzione: t('totali.sol', { chi: nomi[0]!, a: prima[0]!, b: prima[1]!, c: prima[2]!, p, n: p + q, valore: q, colonna }),
    };
  }),
];

/** Due persone che hanno raccolto tre tipi di cose. celle: una riga per persona. */
export function amici(casuale: Casuale, massimo = 15): { nomi: string[]; cose: string[]; celle: number[][]; base: string } {
  const nomi = mescola(casuale, t('nomi').split(';')).slice(0, 2);
  const cose = mescola(casuale, t(scegli(casuale, ['spiaggia', 'bosco', 'orto'] as const)).split(';'));
  const celle = nomi.map(() => cose.map(() => intero(casuale, 2, massimo)));
  return { nomi, cose, celle, base: t('base', { a: nomi[0]!, b: nomi[1]!, x: cose[0]!, y: cose[1]!, z: cose[2]! }) };
}

function disegna(nomi: string[], cose: string[], celle: (number | string)[][]) {
  const dati = nomi.map((nome, i) => `${nome}: ${cose.map((cosa, j) => `${cosa} ${celle[i]![j]}`).join(', ')}`).join('; ');
  return figuraLarga(t('fig', { dati }), tabella([['', ...cose], ...nomi.map((nome, i) => [nome, ...celle[i]!.map(String)])]));
}
