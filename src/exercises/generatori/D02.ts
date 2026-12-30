import testi from '../../../content/it/dati/D02.json';
import { type Casuale, intero, mescola, scegli } from '../../domain/casuale';
import { generatore, risultato, testiEsercizi } from '../aiuti';
import { figuraLarga } from '../figure';
import { simboli } from '../grafici';

const t = testiEsercizi(testi);

/** I dati di un grafico scritti a parole, per la descrizione del disegno. */
export const elenco = (nomi: string[], valori: (number | string)[]) => nomi.map((nome, i) => `${nome} ${String(valori[i]).replace('.', ',')}`).join(', ');

export const GENERATORI_D02 = [
  generatore('D02-due-righe', 530, (casuale) => {
    const { cosa, nomi } = raccolta(casuale, 3);
    const [a, b, c] = [intero(casuale, 2, 8), intero(casuale, 2, 8), intero(casuale, 1, 8)];
    return {
      testo: t('due', { cosa, x: nomi[0]!, y: nomi[1]! }),
      figura: figuraLarga(t('fig', { k: 1, dati: elenco(nomi, [a, b, c]) }), simboli(nomi, [a, b, c])),
      risposta: risultato(a + b),
      soluzione: t('due.sol', { x: nomi[0]!, y: nomi[1]!, a, b, valore: a + b }),
    };
  }),
  generatore('D02-differenza', 565, (casuale) => {
    const { cosa, nomi } = raccolta(casuale, 3);
    const b = intero(casuale, 1, 6);
    const a = intero(casuale, b + 1, 8);
    const valori = [b, a, intero(casuale, 1, 8)];
    return {
      testo: t('differenza', { cosa, x: nomi[1]!, y: nomi[0]! }),
      figura: figuraLarga(t('fig', { k: 1, dati: elenco(nomi, valori) }), simboli(nomi, valori)),
      risposta: risultato(a - b),
      soluzione: t('differenza.sol', { x: nomi[1]!, y: nomi[0]!, a, b, valore: a - b }),
    };
  }),
  generatore('D02-tutti', 590, (casuale) => {
    const { cosa, nomi } = raccolta(casuale, 3);
    const [a, b, c] = [intero(casuale, 2, 7), intero(casuale, 2, 6), intero(casuale, 2, 7)];
    return {
      testo: t('tutti', { cosa, x: nomi[0]!, y: nomi[1]!, z: nomi[2]! }),
      figura: figuraLarga(t('fig', { k: 1, dati: elenco(nomi, [a, b, c]) }), simboli(nomi, [a, b, c])),
      risposta: risultato(a + b + c),
      soluzione: t('tutti.sol', { a, b, c, p: a + b, valore: a + b + c }),
    };
  }),
  generatore('D02-vale-di-piu', 670, (casuale) => {
    const { cosa, nomi } = raccolta(casuale, 3);
    const k = scegli(casuale, [2, 5, 10]);
    const valori = nomi.map(() => intero(casuale, 2, 8));
    const a = valori[1]!;
    return {
      testo: t('vale', { cosa, k, x: nomi[1]! }),
      figura: figuraLarga(t('fig', { k, dati: elenco(nomi, valori) }), simboli(nomi, valori)),
      risposta: risultato(a * k),
      soluzione: t('vale.sol', { x: nomi[1]!, a, k, valore: a * k }),
    };
  }),
];

/** Che cosa si conta e i nomi delle righe, in ordine casuale. */
export function raccolta(casuale: Casuale, quanti: number): { cosa: string; nomi: string[] } {
  const [cosa, ...nomi] = t(scegli(casuale, ['animali', 'frutta', 'giochi', 'mezzi'] as const)).split(';');
  return { cosa: cosa!, nomi: mescola(casuale, nomi).slice(0, quanti) };
}
