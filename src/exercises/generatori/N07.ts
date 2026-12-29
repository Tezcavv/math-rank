import testi from '../../../content/it/numeri/N07.json';
import { intero, scegli } from '../../domain/casuale';
import { daA, generatore, num, pulito, ridotta, risultato, testiEsercizi } from '../aiuti';
import { razionale } from '../verifica/razionale';
import { fraz, propria } from './N04';

const t = testiEsercizi(testi);

const nonQuadrati = daA(5, 200).filter((n) => !Number.isInteger(Math.sqrt(n)));

export const GENERATORI_N07 = [
  generatore('N07-esatta', 1050, (casuale) => {
    if (casuale() < 0.5) {
      const r = intero(casuale, 4, 30);
      const e = `\\sqrt{${r * r}}`;
      return { testo: t('calcola', { e }), risposta: risultato(r), soluzione: t('esatta.sol', { n: r * r, r, e }) };
    }
    const [a, b] = propria(casuale, 12, 3);
    const e = `\\sqrt{${fraz(a * a, b * b)}}`;
    return {
      testo: t('calcola', { e }),
      risposta: ridotta(razionale(a, b)),
      soluzione: t('esattaFrazione.sol', {
        passaggi: `${e} = ${fraz(`\\sqrt{${a * a}}`, `\\sqrt{${b * b}}`)} = ${fraz(a, b)}`,
      }),
    };
  }),
  generatore('N07-interi', 1130, (casuale) => {
    const n = scegli(casuale, nonQuadrati);
    const r = Math.floor(Math.sqrt(n));
    return {
      testo: t('interi', { n }),
      risposta: risultato(r),
      soluzione: t('interi.sol', { n, r, s: r + 1, q: r * r, u: (r + 1) ** 2 }),
    };
  }),
  generatore('N07-approssima', 1270, (casuale) => {
    const n = scegli(casuale, nonQuadrati);
    const a = Math.floor(Math.sqrt(n) * 10) / 10;
    const b = pulito(a + 0.1);
    const valore = Number(Math.sqrt(n).toFixed(1));
    const r = Math.floor(Math.sqrt(n));
    return {
      testo: t('approssima', { n }),
      risposta: { modo: 'approssimata', valore: Math.sqrt(n).toFixed(6), tolleranza: '0.1' },
      soluzione: t('approssima.sol', {
        n, r, s: r + 1, a: num(a), b: num(b), qa: num(a * a), qb: num(b * b), valore: num(valore),
      }),
    };
  }),
  generatore('N07-problema', 1230, (casuale) => {
    const r = intero(casuale, 5, 30);
    const area = r * r;
    if (casuale() < 0.5) {
      const valore = 4 * r;
      return { testo: t('recinto', { area }), risposta: risultato(valore), soluzione: t('recinto.sol', { area, r, valore }) };
    }
    const k = scegli(casuale, [10, 15, 20, 25, 30]);
    const valore = r * k;
    return { testo: t('piastrelle', { area, k }), risposta: risultato(valore), soluzione: t('piastrelle.sol', { area, r, k, valore }) };
  }),
  generatore('N07-espressione', 1340, (casuale) => {
    const [x, y, z] = scegli(casuale, [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17]] as const);
    const [k, q] = [intero(casuale, 2, 6), intero(casuale, 2, 9)];
    const e = `${k} \\cdot \\sqrt{${x}^2 + ${y}^2} - \\sqrt{${q * q}}`;
    const valore = k * z - q;
    return {
      testo: t('calcola', { e }),
      risposta: risultato(valore),
      soluzione: t('espressione.sol', {
        passaggi: `${e} = ${k} \\cdot \\sqrt{${x * x} + ${y * y}} - ${q} = ${k} \\cdot \\sqrt{${z * z}} - ${q} = ${k} \\cdot ${z} - ${q} = ${valore}`,
      }),
    };
  }),
  generatore('N07-vialetto', 1450, (casuale) => {
    const [r, k] = [intero(casuale, 5, 25), intero(casuale, 1, 4)];
    const [area, esterno] = [r * r, r + 2 * k];
    const grande = esterno * esterno;
    return {
      testo: t('vialetto', { area, k }),
      risposta: risultato(grande - area),
      soluzione: t('vialetto.sol', { area, k, r, esterno, grande, valore: grande - area }),
    };
  }),
];
