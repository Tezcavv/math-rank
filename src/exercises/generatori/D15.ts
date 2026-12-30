import testi from '../../../content/it/dati/D15.json';
import { intero, scegli } from '../../domain/casuale';
import { daA, generatore, num, ridotta, risultato, testiEsercizi } from '../aiuti';
import { razionale } from '../verifica/razionale';
import { passaggi } from './D12';

const t = testiEsercizi(testi);

/** Due gruppi di numero diverso, con percentuali diverse, per cui il risultato è intero: [persone, percentuale, persone, percentuale]. */
const GRUPPI = [20, 30, 40, 50, 60].flatMap((n) =>
  [20, 25, 30, 50, 100].flatMap((m) =>
    [20, 40, 60, 80].flatMap((p) =>
      [20, 40, 60, 80].filter((q) => n !== m && p !== q && (n * p + m * q) % (n + m) === 0).map((q) => [n, p, m, q] as const),
    ),
  ),
);

export const GENERATORI_D15 = [
  generatore('D15-relativa', 1030, (casuale) => {
    const n = scegli(casuale, [12, 15, 18, 20, 24, 30, 36, 40]);
    const k = intero(casuale, 2, n - 2);
    return {
      testo: t(scegli(casuale, ['relativaDado', 'relativaVoti'] as const), { n, k }),
      risposta: ridotta(razionale(k, n)),
      soluzione: t('relativa.sol', { n, k, passaggi: passaggi(k, n) }),
    };
  }),
  generatore('D15-percentuale', 1120, (casuale) => {
    const n = scegli(casuale, [20, 25, 40, 50, 80, 200]);
    const k = scegli(casuale, daA(1, n - 1).filter((x) => (x * 100) % n === 0));
    return {
      testo: t('percentuale', { n, k }),
      risposta: { ...risultato((k * 100) / n), percentuale: true },
      soluzione: t('percentuale.sol', { n, k, valore: (k * 100) / n }),
    };
  }),
  generatore('D15-dal-relativo', 1230, (casuale) => {
    const n = scegli(casuale, [40, 60, 80, 120, 160, 200, 300]);
    const f = intero(casuale, 1, 19) * 0.05;
    return {
      testo: t('assoluta', { n, f: num(f) }),
      risposta: risultato(n * f),
      soluzione: t('assoluta.sol', { n, f: num(f), valore: num(n * f) }),
    };
  }),
  generatore('D15-totale', 1330, (casuale) => {
    const [p, q] = [intero(casuale, 2, 8) * 5, intero(casuale, 2, 8) * 5];
    const r = 100 - p - q;
    const n = scegli(casuale, [40, 60, 80, 120, 160, 200].filter((x) => (x * r) % 100 === 0));
    const k = (n * r) / 100;
    return {
      testo: t('totale', { p, q, k }),
      risposta: risultato(n),
      soluzione: t('totale.sol', { p, q, r, k, valore: n }),
    };
  }),
  generatore('D15-due-gruppi', 1430, (casuale) => {
    const [n, p, m, q] = scegli(casuale, GRUPPI);
    const [a, b] = [(n * p) / 100, (m * q) / 100];
    return {
      testo: t('gruppi', { n, p, m, q }),
      risposta: { ...risultato(((a + b) * 100) / (n + m)), percentuale: true },
      soluzione: t('gruppi.sol', { n, p, m, q, a, b, c: a + b, tot: n + m, valore: ((a + b) * 100) / (n + m) }),
    };
  }),
];
