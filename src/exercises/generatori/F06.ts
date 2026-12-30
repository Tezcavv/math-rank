import testi from '../../../content/it/funzioni/F06.json';
import { intero, scegli } from '../../domain/casuale';
import { daA, generatore, num, risultato, testiEsercizi } from '../aiuti';

const t = testiEsercizi(testi);

/** x1 e y1 con prodotto divisibile (anche a metà) per x2. */
const TERNE = daA(2, 12).flatMap((x1) =>
  daA(4, 20).flatMap((y1) => daA(3, 15).filter((x2) => x2 !== x1 && x2 !== y1 && (2 * x1 * y1) % x2 === 0 && x1 * y1 >= 24).map((x2) => [x1, y1, x2] as const)),
);

/** Persone, giorni previsti, giorni passati, persone in più: i giorni che restano sono interi. */
const LAVORI = daA(3, 9).flatMap((n) =>
  daA(6, 15).flatMap((giorni) =>
    daA(2, 4).flatMap((dopo) => daA(1, 6).filter((altri) => (n * (giorni - dopo)) % (n + altri) === 0).map((altri) => [n, giorni, dopo, altri] as const)),
  ),
);

export const GENERATORI_F06 = [
  generatore('F06-valore-che-manca', 1130, (casuale) => {
    const [x1, y1, x2] = scegli(casuale, TERNE);
    return {
      testo: t(scegli(casuale, ['rettangoli', 'riparti', 'xy'] as const), { x1, y1, x2 }),
      risposta: risultato((x1 * y1) / x2),
      soluzione: t('manca.sol', { x1, y1, k: x1 * y1, x2, valore: num((x1 * y1) / x2) }),
    };
  }),
  generatore('F06-diretta-o-inversa', 1230, (casuale) => {
    const inversa = casuale() < 0.5;
    if (inversa) {
      const [x1, y1, x2] = scegli(casuale, TERNE);
      return {
        testo: t('operai', { x1, y1, x2 }),
        risposta: risultato((x1 * y1) / x2),
        soluzione: t('operai.sol', { x1, y1, k: x1 * y1, x2, valore: num((x1 * y1) / x2) }),
      };
    }
    const [x1, k, x2] = [intero(casuale, 2, 6), intero(casuale, 5, 20), intero(casuale, 7, 12)];
    return {
      testo: t('macchine', { x1, y1: x1 * k, x2 }),
      risposta: risultato(k * x2),
      soluzione: t('macchine.sol', { x1, y1: x1 * k, k, x2, valore: k * x2 }),
    };
  }),
  generatore('F06-percentuali', 1330, (casuale) => {
    const [piu, meno] = scegli(casuale, [[25, 20], [100, 50], [300, 75], [60, 37.5], [150, 60], [400, 80]] as const);
    const y = scegli(casuale, [40, 80, 120, 160, 200, 240]);
    return {
      testo: t(scegli(casuale, ['percento', 'percentoViaggio'] as const), { piu, y }),
      risposta: { ...risultato(meno), percentuale: true },
      soluzione: t('percento.sol', { piu, f: num(1 + piu / 100), y, nuova: num(y / (1 + piu / 100)), d: num(y - y / (1 + piu / 100)), valore: num(meno) }),
    };
  }),
  generatore('F06-arrivano-altri', 1430, (casuale) => {
    const [n, giorni, dopo, altri] = scegli(casuale, LAVORI);
    const resto = n * (giorni - dopo);
    return {
      testo: t(altri === 1 ? 'altriUno' : 'altri', { n, giorni, dopo, altri }),
      risposta: risultato(resto / (n + altri)),
      soluzione: t('altri.sol', { n, giorni, dopo, altri, r: giorni - dopo, resto, tutti: n + altri, valore: resto / (n + altri) }),
    };
  }),
];
