import testi from '../../../content/it/dati/D17.json';
import { type Casuale, intero, scegli } from '../../domain/casuale';
import { generatore, num, ridotta, risultato, testiEsercizi } from '../aiuti';
import { figuraLarga } from '../figure';
import { barre } from '../grafici';
import { razionale } from '../verifica/razionale';
import { passaggi } from './D12';

const t = testiEsercizi(testi);

export const GENERATORI_D17 = [
  generatore('D17-quale-grafico', 1020, (casuale) => {
    const caso = intero(casuale, 0, 2) as 0 | 1 | 2;
    const luogo = scegli(casuale, t('luoghi').split(';'));
    return {
      testo: t('quale', { situazione: t(scegli(casuale, [`caso.${caso}.a`, `caso.${caso}.b`] as const), { luogo }) }),
      risposta: { modo: 'scelta', opzioni: [t('linee'), t('barre'), t('torta')], corretta: caso },
      soluzione: t(`quale.sol.${caso}`),
    };
  }, false),
  generatore('D17-leggi-la-scala', 1060, (casuale) => {
    const { a, b, figura } = tagliato(casuale);
    return {
      testo: `${t('base', a)} ${t('leggi')}`,
      figura,
      risposta: risultato(b.valore - a.valore),
      soluzione: t('leggi.sol', { a: a.valore, b: b.valore, da: a.da, valore: b.valore - a.valore }),
    };
  }),
  generatore('D17-aumento-vero', 1130, (casuale) => {
    const { a, b, figura } = tagliato(casuale, true);
    const d = b.valore - a.valore;
    return {
      testo: `${t('base', a)} ${t('aumento')}`,
      figura,
      risposta: { ...risultato((d * 100) / a.valore), percentuale: true },
      soluzione: t('aumento.sol', { a: a.valore, b: b.valore, d, valore: num((d * 100) / a.valore) }),
    };
  }),
  generatore('D17-rapporto-apparente', 1240, (casuale) => {
    const [da, piccola, k] = [10 * intero(casuale, 2, 9), intero(casuale, 2, 12), intero(casuale, 2, 5)];
    const [a, b] = [da + piccola, da + k * piccola];
    return {
      testo: t('appare', { da, a, b }),
      risposta: risultato(k),
      soluzione: t('appare.sol', { da, a, b, pa: piccola, pb: k * piccola, valore: k }),
    };
  }),
  generatore('D17-rapporto-vero', 1330, (casuale) => {
    const [h, k] = [intero(casuale, 2, 5), intero(casuale, 2, 4)];
    const da = scegli(casuale, [10, 20, 30, 40, 50, 60].filter((v) => v > k * h));
    const [a, b] = [da + h, da + k * h];
    return {
      testo: t('vero', { da, h, k }),
      risposta: ridotta(razionale(b, a)),
      soluzione: t('vero.sol', { da, h, k, a, b, ph: k * h, passaggi: passaggi(b, a) }),
    };
  }),
  generatore('D17-dove-parte-l-asse', 1430, (casuale) => {
    const [da, piccola, k] = [5 * intero(casuale, 4, 18), intero(casuale, 2, 12), intero(casuale, 2, 4)];
    const [a, b] = [da + piccola, da + k * piccola];
    return {
      testo: t('asse', { a, b, k }),
      risposta: risultato(da, { incognita: 'x' }),
      soluzione: t('asse.sol', { a, b, k, meno: k - 1 === 1 ? '' : k - 1, ka: k * a, diff: k * a - b, valore: da }),
    };
  }),
];

/** Due barre su un asse che non parte da 0. Con percentuale, l'aumento è una percentuale intera. */
function tagliato(casuale: Casuale, percentuale = false) {
  const passo = percentuale ? 10 : scegli(casuale, [5, 10]);
  const coppie = percentuale
    ? ([[50, 60], [50, 80], [50, 70], [80, 100], [100, 110], [100, 130], [100, 120], [40, 50], [40, 60], [200, 220], [200, 230], [120, 150], [60, 90]] as const)
    : ([[7, 10], [8, 11], [9, 13], [12, 14], [15, 18], [11, 15]] as const).map(([x, y]) => [x * passo, y * passo] as const);
  const [x, y] = scegli(casuale, coppie);
  const da = x - passo;
  const [primo, secondo] = scegli(casuale, [[2021, 2022], [2022, 2023], [2023, 2024], [2024, 2025]] as const);
  const base = { chi: scegli(casuale, t('aziende').split(';')), luogo: scegli(casuale, t('luoghi').split(';')), da, primo, secondo };
  return {
    a: { ...base, valore: x },
    b: { ...base, valore: y },
    figura: figuraLarga(t('fig', { da, primo, secondo, x, y }), barre([String(primo), String(secondo)], [x, y], passo, da)),
  };
}
