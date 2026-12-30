import testi from '../../../content/it/funzioni/F10.json';
import { intero, scegli } from '../../domain/casuale';
import { daA, generatore, mcmInteri, num, pulito, risultato, testiEsercizi } from '../aiuti';

const t = testiEsercizi(testi);

export const GENERATORI_F10 = [
  generatore('F10-chilometri-compresi', 1450, (casuale) => {
    const [fisso, compresi, m, extra] = [intero(casuale, 20, 60), 10 * intero(casuale, 5, 15), intero(casuale, 1, 9) / 10, 10 * intero(casuale, 2, 12)];
    const costo = pulito(fisso + m * extra);
    return {
      testo: t('compresi', { fisso, compresi, m: num(m), costo: num(costo) }),
      risposta: risultato(compresi + extra),
      soluzione: t('compresi.sol', { fisso, compresi, m: num(m), costo: num(costo), d: num(m * extra), extra, valore: compresi + extra }),
    };
  }),
  generatore('F10-prezzo-a-testa', 1465, (casuale) => {
    const [testa, n, quota] = [intero(casuale, 3, 15), intero(casuale, 8, 40), intero(casuale, 4, 15)];
    return {
      testo: t('testa', { fisso: n * quota, testa, totale: testa + quota }),
      risposta: risultato(n),
      soluzione: t('testa.sol', { fisso: n * quota, testa, totale: testa + quota, quota, valore: n }),
    };
  }),
  generatore('F10-due-treni', 1480, (casuale) => {
    const [v1, v2, prima, insieme] = [10 * intero(casuale, 5, 12), 10 * intero(casuale, 5, 12), intero(casuale, 1, 2), intero(casuale, 1, 3)];
    const strada = v1 * prima + (v1 + v2) * insieme;
    return {
      testo: t(prima === 1 ? 'treniUna' : 'treni', { strada, v1, v2, prima }),
      risposta: risultato(v1 * (prima + insieme)),
      soluzione: t('treni.sol', { strada, v1, v2, prima, fatti: v1 * prima, resto: (v1 + v2) * insieme, somma: v1 + v2, insieme, ore: prima + insieme, valore: v1 * (prima + insieme) }),
    };
  }),
  generatore('F10-rubinetti', 1490, (casuale) => {
    // Il primo riempie da solo in a ore, tutti e due insieme in c ore: quanto impiega il secondo da solo?
    const [a, b, c] = scegli(casuale, daA(2, 30).flatMap((x) => daA(2, 40).filter((y) => x !== y && (x * y) % (x + y) === 0).map((y) => [x, y, (x * y) / (x + y)] as const)));
    const litri = mcmInteri(mcmInteri(a, b), c) * scegli(casuale, [10, 20]);
    return {
      testo: t('rubinetti', { litri, a, c }),
      risposta: risultato(b),
      soluzione: t('rubinetti.sol', { litri, a, c, p: litri / a, s: litri / c, d: litri / b, valore: b }),
    };
  }),
];
