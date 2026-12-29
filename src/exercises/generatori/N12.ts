import testi from '../../../content/it/numeri/N12.json';
import { intero, scegli } from '../../domain/casuale';
import { daA, euro, generatore, mcdInteri, num, risultato, testiEsercizi } from '../aiuti';
import { fraz } from './N04';

const t = testiEsercizi(testi);

export const GENERATORI_N12 = [
  generatore('N12-frazione-percentuale', 1400, (casuale) => {
    const b = intero(casuale, 3, 8);
    const a = scegli(casuale, daA(2, b - 1).filter((valore) => mcdInteri(valore, b) === 1));
    const p = scegli(casuale, [10, 15, 20, 25, 30, 35, 40, 45, 60]);
    const n = b * 20 * intero(casuale, 2, 8);
    const m = (n / b) * a;
    const valore = (m * p) / 100;
    return {
      testo: t(scegli(casuale, ['scuola', 'azienda'] as const), { n, f: fraz(a, b), p }),
      risposta: risultato(valore),
      soluzione: t('frazionePercentuale.sol', { n, a, b, m, p, valore: num(valore) }),
    };
  }),
  generatore('N12-doppio-sconto', 1440, (casuale) => {
    const [p, q] = [scegli(casuale, [10, 20, 30, 40, 50]), scegli(casuale, [5, 10, 15, 20, 25, 30])];
    const n = scegli(casuale, [100, 200, 300, 400, 500]);
    const s1 = (n * p) / 100;
    const r1 = n - s1;
    const s2 = (r1 * q) / 100;
    const r2 = r1 - s2;
    const valore = ((n - r2) / n) * 100;
    return {
      testo: t('doppioSconto', { n, p, q }),
      risposta: risultato(valore, { percentuale: true }),
      soluzione: t('doppioSconto.sol', { n, q, s1, r1, s2: num(s2), r2: num(r2), s: num(n - r2), valore: num(valore) }),
    };
  }),
  generatore('N12-espressione', 1430, (casuale) => {
    // √(r²) · (-a) - (-b)² : c + d²
    const [r, a, c] = [intero(casuale, 2, 12), intero(casuale, 2, 9), intero(casuale, 2, 5)];
    const [k, d] = [scegli(casuale, [1, 2]), intero(casuale, 2, 9)];
    const b = c * k;
    const e = `\\sqrt{${r * r}} \\cdot (-${a}) - (-${b})^2 : ${c} + ${d}^2`;
    const valore = -r * a - (b * b) / c + d * d;
    return {
      testo: t('calcola', { e }),
      risposta: risultato(valore),
      soluzione: t('espressione.sol', {
        passaggi: `${e} = ${r} \\cdot (-${a}) - ${b * b} : ${c} + ${d * d} = -${r * a} - ${(b * b) / c} + ${d * d} = ${valore}`,
      }),
    };
  }),
  generatore('N12-giardino', 1470, (casuale) => {
    const [r, k] = [intero(casuale, 7, 25), intero(casuale, 1, 4)];
    const [c, p] = [intero(casuale, 4, 15), scegli(casuale, [5, 10, 15, 20, 25])];
    const m = 4 * r - k;
    const tot = m * c;
    const s = (tot * p) / 100;
    return {
      testo: t('giardino', { area: r * r, k, c, p }),
      risposta: risultato(tot - s),
      soluzione: t('giardino.sol', { area: r * r, r, k, m, c, tot, p, s: euro(s), valore: euro(tot - s) }),
    };
  }),
  generatore('N12-serbatoio', 1450, (casuale) => {
    // I a/b del totale; se ne usa il p% e restano r litri.
    const b = intero(casuale, 3, 8);
    const a = scegli(casuale, daA(2, b - 1).filter((valore) => mcdInteri(valore, b) === 1));
    const p = scegli(casuale, [10, 20, 25, 30, 40, 60, 75]);
    const prima = a * 20 * intero(casuale, 1, 6);
    const r = (prima * (100 - p)) / 100;
    const valore = (prima / a) * b;
    return {
      testo: t('serbatoio', { f: fraz(a, b), p, r }),
      risposta: risultato(valore),
      soluzione: t('serbatoio.sol', { p, r, tenuto: 100 - p, prima, a, b, parte: prima / a, valore }),
    };
  }),
];
