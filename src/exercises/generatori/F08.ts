import testi from '../../../content/it/funzioni/F08.json';
import { intero, scegli } from '../../domain/casuale';
import { generatore, mcmInteri, num, risultato, testiEsercizi } from '../aiuti';

const t = testiEsercizi(testi);

export const GENERATORI_F08 = [
  generatore('F08-minuti', 1130, (casuale) => {
    const [minuti, v] = [scegli(casuale, [10, 15, 20, 30, 40, 45, 50, 75, 90]), 12 * intero(casuale, 1, 10)];
    return {
      testo: t(scegli(casuale, ['strada', 'acqua'] as const), { v, minuti }),
      risposta: risultato((v * minuti) / 60),
      soluzione: t('strada.sol', { v, uno: num(v / 60), minuti, valore: (v * minuti) / 60 }),
    };
  }),
  generatore('F08-metri-al-secondo', 1230, (casuale) => {
    const v = intero(casuale, 2, 40);
    const versoKm = casuale() < 0.5;
    return versoKm
      ? { testo: t('inKm', { v }), risposta: risultato(v * 3.6), soluzione: t('inKm.sol', { v, m: num(v * 3600), valore: num(v * 3.6) }) }
      : { testo: t('inMetri', { v: num(v * 3.6) }), risposta: risultato(v), soluzione: t('inMetri.sol', { v: num(v * 3.6), m: num(v * 3600), valore: v }) };
  }),
  generatore('F08-entra-ed-esce', 1330, (casuale) => {
    const [esce, netto, tempo] = [intero(casuale, 2, 9), intero(casuale, 2, 12), intero(casuale, 5, 30)];
    const partenza = 10 * intero(casuale, 1, 9);
    return {
      testo: t('vasca', { partenza, entra: esce + netto, esce, fine: partenza + netto * tempo }),
      risposta: risultato(tempo),
      soluzione: t('vasca.sol', { partenza, entra: esce + netto, esce, netto, fine: partenza + netto * tempo, d: netto * tempo, valore: tempo }),
    };
  }),
  generatore('F08-andata-e-ritorno', 1430, (casuale) => {
    const [a, b] = scegli(casuale, [[20, 30], [30, 60], [40, 60], [60, 90], [50, 75], [45, 90], [15, 30], [60, 120], [40, 120], [20, 60], [30, 45], [80, 120], [30, 70]] as const);
    const strada = mcmInteri(a, b) * scegli(casuale, [1, 2]);
    const [andata, ritorno] = [strada / a, strada / b];
    const inverso = casuale() < 0.5;
    const [v1, v2, t1, t2] = inverso ? [b, a, ritorno, andata] : [a, b, andata, ritorno];
    return {
      testo: t('andata', { strada, v1, v2 }),
      risposta: risultato((2 * strada) / (t1 + t2)),
      soluzione: t('andata.sol', { strada, v1, v2, t1, t2, ore: t1 + t2, tutta: 2 * strada, media: num((v1 + v2) / 2), valore: (2 * strada) / (t1 + t2) }),
    };
  }),
];
