import testi from '../../../content/it/algebra/A02.json';
import { intero, scegli } from '../../domain/casuale';
import { generatore, testiEsercizi } from '../aiuti';
import type { RispostaAttesa } from '../verifica';

const t = testiEsercizi(testi);

/** Qualsiasi espressione equivalente va bene: qui conta aver capito il testo. */
const espressione = (valore: string): RispostaAttesa => ({ modo: 'equivalente', valore });

export const GENERATORI_A02 = [
  generatore('A02-frase', 1040, (casuale) => {
    const [a, b] = [intero(casuale, 2, 9), intero(casuale, 1, 15)];
    const caso = scegli(casuale, ['poiSomma', 'poiTogli', 'sommaPrima', 'dividi'] as const);
    const [primo, valore] = {
      poiSomma: [`${a}n`, `${a}n + ${b}`],
      poiTogli: [`${a}n`, `${a}n - ${b}`],
      sommaPrima: [`n + ${b}`, `${a}(n + ${b})`],
      dividi: [`\\frac{n}{${a}}`, `\\frac{n}{${a}} + ${b}`],
    }[caso] as [string, string];
    return {
      testo: t('chiedi', { frase: t(caso, { a, b }) }),
      risposta: espressione(valore),
      soluzione: t('ordine.sol', { passo: t(caso === 'sommaPrima' ? 'passo.parentesi' : 'passo.poi', { primo }), valore }),
    };
  }),
  generatore('A02-contesto', 1130, (casuale) => {
    const caso = scegli(casuale, ['taxi', 'palestra', 'buono'] as const);
    const a = { taxi: intero(casuale, 2, 4), palestra: intero(casuale, 25, 50), buono: intero(casuale, 9, 20) }[caso];
    const b = intero(casuale, 3, 9) * (caso === 'taxi' ? 1 : 5);
    const valore = `${a}k ${caso === 'buono' ? '-' : '+'} ${b}`;
    return {
      testo: t(caso, { a, b }),
      risposta: espressione(valore),
      soluzione: t('contesto.sol', { a, b, valore, verbo: t(caso === 'buono' ? 'tolta' : 'aggiunta') }),
    };
  }),
  generatore('A02-rettangolo', 1230, (casuale) => {
    const piu = casuale() < 0.6;
    const [a, b] = [intero(casuale, 2, 9), intero(casuale, 1, 25)];
    const lato = piu ? `x + ${b}` : `${a}x`;
    const valore = piu ? `4x + ${2 * b}` : `${2 * (a + 1)}x`;
    return {
      testo: t('rettangolo', { frase: piu ? t('piuLungo', { b }) : t('volteLungo', { a }) }),
      risposta: espressione(valore),
      soluzione: t('rettangolo.sol', { lato, valore }),
    };
  }),
  generatore('A02-eta', 1340, (casuale) => {
    const [a, b] = [intero(casuale, 2, 7), intero(casuale, 2, 12)];
    const valore = `${a + 1}n + ${2 * b}`;
    return {
      testo: t('eta', { a, b }),
      risposta: espressione(valore),
      soluzione: t('eta.sol', { a, b, s: a + 1, d: 2 * b }),
    };
  }),
  generatore('A02-resto', 1450, (casuale) => {
    const [a, c, b] = [intero(casuale, 2, 6), intero(casuale, 2, 6), intero(casuale, 1, 4)];
    const banconota = scegli(casuale, [50, 100]);
    return {
      testo: t('resto', { a, c, b, banconota }),
      risposta: espressione(`${banconota + c * b} - ${a + c}q`),
      soluzione: t('resto.sol', { a, c, b, banconota, cb: c * b, s: a + c, tot: banconota + c * b }),
    };
  }),
];
