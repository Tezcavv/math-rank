import testi from '../../../content/it/numeri/B21.json';
import { intero, scegli } from '../../domain/casuale';
import { daA, euro, generatore, num, risultato, testiEsercizi } from '../aiuti';
import { fraz } from './N04';

const t = testiEsercizi(testi);

export const GENERATORI_B21 = [
  generatore('B21-spesa', 950, (casuale) => {
    const [w, p] = [scegli(casuale, [5, 15, 25]), 2 * intero(casuale, 8, 20)];
    const [k, q] = [intero(casuale, 2, 5), 10 * intero(casuale, 8, 25)];
    const [frutta, bottiglie] = [w * p, k * q];
    const tot = frutta + bottiglie;
    return {
      testo: t('spesa', { w: num(w / 10), p: euro(p / 10), k, q: euro(q / 100) }),
      risposta: risultato((3000 - tot) / 100),
      soluzione: t('spesa.sol', {
        p1: `${num(w / 10)} \\cdot ${euro(p / 10)} = ${euro(frutta / 100)}`,
        p2: `${k} \\cdot ${euro(q / 100)} = ${euro(bottiglie / 100)}`,
        p3: `${euro(frutta / 100)} + ${euro(bottiglie / 100)} = ${euro(tot / 100)}`,
        p4: `30 - ${euro(tot / 100)} = ${euro((3000 - tot) / 100)}`,
      }),
    };
  }),
  generatore('B21-sconto', 965, (casuale) => {
    const [p, b] = scegli(casuale, [[50, 2], [25, 4], [20, 5], [10, 10]] as const);
    const [k, n] = [intero(casuale, 2, 5), 10 * intero(casuale, 1, 6)];
    const tot = k * n;
    const s = tot / b;
    return {
      testo: t('magliette', { k, n, p }),
      risposta: risultato(tot - s),
      soluzione: t('magliette.sol', { k, n, tot, p, b, f: fraz(1, b), s: euro(s), valore: euro(tot - s) }),
    };
  }),
  generatore('B21-viaggio', 980, (casuale) => {
    const [r, l] = [intero(casuale, 12, 20), intero(casuale, 6, 25)];
    const p = 5 * intero(casuale, 32, 39);
    return {
      testo: t('viaggio', { d: r * l, r, p: euro(p / 100) }),
      risposta: risultato((l * p) / 100),
      soluzione: t('viaggio.sol', { d: r * l, r, l, p: euro(p / 100), valore: euro((l * p) / 100) }),
    };
  }),
  generatore('B21-stipendio', 995, (casuale) => {
    const b = intero(casuale, 3, 6);
    const a = scegli(casuale, daA(1, b - 1));
    const [q, d] = scegli(casuale, [[50, 2], [25, 4], [20, 5], [10, 10]] as const);
    const parte = 100 * intero(casuale, 2, 5);
    const [n, casa, resto] = [b * parte, a * parte, (b - a) * parte];
    const cibo = resto / d;
    return {
      testo: t('stipendio', { n: num(n), f: fraz(a, b), q }),
      risposta: risultato(resto - cibo),
      soluzione: t('stipendio.sol', {
        p1: `${num(n)} : ${b} \\cdot ${a} = ${num(casa)}`,
        p2: `${num(n)} - ${num(casa)} = ${num(resto)}`,
        q, p3: `${num(resto)} : ${d} = ${num(cibo)}`,
        p4: `${num(resto)} - ${num(cibo)} = ${num(resto - cibo)}`,
      }),
    };
  }),
];
