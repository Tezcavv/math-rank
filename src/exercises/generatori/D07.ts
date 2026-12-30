import testi from '../../../content/it/dati/D07.json';
import { intero, scegli } from '../../domain/casuale';
import { generatore, risultato, testiEsercizi } from '../aiuti';
import { figuraLarga } from '../figure';
import { barre, simboli } from '../grafici';
import { elenco, raccolta } from './D02';

const t = testiEsercizi(testi);

export const GENERATORI_D07 = [
  generatore('D07-quanti-dischetti', 715, (casuale) => {
    const k = scegli(casuale, [2, 3, 4, 5, 6, 8, 10]);
    const n = intero(casuale, 3, 10);
    return {
      testo: t(scegli(casuale, ['dischettiLibri', 'dischettiAlberi'] as const), { k, tot: n * k }),
      risposta: risultato(n),
      soluzione: t('dischetti.sol', { k, tot: n * k, valore: n }),
    };
  }),
  generatore('D07-mezzo-dischetto', 740, (casuale) => {
    const { cosa, nomi } = raccolta(casuale, 3);
    const k = scegli(casuale, [2, 4, 6, 10]);
    const n = intero(casuale, 2, 7);
    const valori = [intero(casuale, 2, 8), n + 0.5, intero(casuale, 2, 8)];
    return {
      testo: t('mezzo', { cosa, k, x: nomi[1]! }),
      figura: figuraLarga(t('mezzo.fig', { k, dati: elenco(nomi, valori) }), simboli(nomi, valori)),
      risposta: risultato(n * k + k / 2),
      soluzione: t('mezzo.sol', { n, k, p: n * k, meta: k / 2, valore: n * k + k / 2 }),
    };
  }),
  generatore('D07-tra-due-linee', 770, (casuale) => {
    const { cosa, nomi } = raccolta(casuale, 4);
    const passo = scegli(casuale, [10, 20, 100]);
    const k = intero(casuale, 1, 5);
    const valori = [intero(casuale, 1, 6), k + 0.5, intero(casuale, 1, 6), intero(casuale, 2, 6)].map((v) => v * passo);
    const valore = valori[1]!;
    return {
      testo: t('linee', { cosa, x: nomi[1]!, nomi: `${nomi.slice(0, 3).join(', ')} e ${nomi[3]!}` }),
      figura: figuraLarga(t('linee.fig', { passo, dati: elenco(nomi, valori) }), barre(nomi, valori, passo)),
      risposta: risultato(valore),
      soluzione: t('linee.sol', { x: nomi[1]!, sotto: k * passo, sopra: (k + 1) * passo, passo, meta: passo / 2, valore }),
    };
  }),
  generatore('D07-barra-coperta', 830, (casuale) => {
    const { cosa, nomi } = raccolta(casuale, 4);
    const passo = scegli(casuale, [10, 20, 50]);
    const [a, b, c, d] = nomi.map(() => intero(casuale, 1, 6) * passo) as [number, number, number, number];
    const n = a + b + c + d;
    const mostrate = nomi.slice(0, 3);
    return {
      testo: t('coperta', { cosa, x: nomi[3]!, n }),
      figura: figuraLarga(t('linee.fig', { passo, dati: elenco(mostrate, [a, b, c]) }), barre(mostrate, [a, b, c], passo)),
      risposta: risultato(d),
      soluzione: t('coperta.sol', { a, b, c, p: a + b + c, n, valore: d }),
    };
  }),
];
