import testi from '../../../content/it/funzioni/F13.json';
import { intero, scegli } from '../../domain/casuale';
import { conSegno, generatore, num, par, risultato, testiEsercizi } from '../aiuti';
import { trinomio } from './A12';

const t = testiEsercizi(testi);

export const GENERATORI_F13 = [
  generatore('F13-tasso-medio', 1540, (casuale) => {
    const [anno, passo, m] = [intero(casuale, 1990, 2010), intero(casuale, 4, 15), 10 * conSegno(casuale, 2, 30)];
    const y1 = 1000 * intero(casuale, 12, 40);
    const y2 = y1 + m * passo;
    return {
      testo: t('tasso', { a: anno, y1: num(y1), b: anno + passo, y2: num(y2) }),
      risposta: risultato(m),
      soluzione: t('tasso.sol', { a: anno, b: anno + passo, passo, y1: num(y1), y2: num(y2), dy: num(m * passo), valore: m }),
    };
  }),
  generatore('F13-scala-graduata', 1630, (casuale) => {
    // Una scala lineare: a 0 gradi vale q, a 100 gradi vale q + 100m.
    const [m, q, x] = [intero(casuale, 3, 25) / 5, intero(casuale, 5, 60), 5 * intero(casuale, 1, 19)];
    return {
      testo: t('scala', { q, fine: num(q + 100 * m), x }),
      risposta: risultato(m * x + q),
      soluzione: t('scala.sol', { q, fine: num(q + 100 * m), tutto: num(100 * m), m: num(m), x, p: num(m * x), valore: num(m * x + q) }),
    };
  }),
  generatore('F13-valore-di-partenza', 1730, (casuale) => {
    const [m, x1, dx, q] = [-intero(casuale, 2, 15), intero(casuale, 2, 5), intero(casuale, 2, 6), 10 * intero(casuale, 15, 40)];
    const [y1, y2] = [q + m * x1, q + m * (x1 + dx)];
    return {
      testo: t(scegli(casuale, ['partenza', 'quota'] as const), { x1, y1, x2: x1 + dx, y2 }),
      risposta: risultato(q),
      soluzione: t('partenza.sol', { x1, y1, x2: x1 + dx, y2, dx, dy: y2 - y1, m, mPar: par(m), valore: q }),
    };
  }),
  generatore('F13-tasso-di-una-curva', 1830, (casuale) => {
    const [b, c, x1, dx] = [conSegno(casuale, 1, 6), conSegno(casuale, 1, 9), intero(casuale, -3, 3), intero(casuale, 2, 5)];
    const [f, x2] = [(x: number) => x * x + b * x + c, x1 + dx];
    return {
      testo: t('curva', { f: trinomio(1, b, c), x1, x2 }),
      risposta: risultato((f(x2) - f(x1)) / dx),
      soluzione: t('curva.sol', { x1, x2, y1: f(x1), y2: f(x2), dx: `${x2} - ${par(x1)} = ${dx}`, dy: `${f(x2)} - ${par(f(x1))} = ${f(x2) - f(x1)}`, conto: `${f(x2) - f(x1)} : ${dx} = ${(f(x2) - f(x1)) / dx}` }),
    };
  }),
  generatore('F13-quando-raggiunge', 1930, (casuale) => {
    const [m, x1, dx] = [conSegno(casuale, 2, 9), intero(casuale, 1, 6), intero(casuale, 2, 5)];
    const y1 = 10 * intero(casuale, 8, 20);
    const y2 = y1 + m * dx;
    const x = x1 + dx + intero(casuale, 2, 9) + 0.5 * intero(casuale, 0, 1);
    const k = y1 + m * (x - x1);
    return {
      testo: t('raggiunge', { x1, y1, x2: x1 + dx, y2, k: num(k) }),
      risposta: risultato(x, { incognita: 'x' }),
      soluzione: t('raggiunge.sol', { x1, y1, x2: x1 + dx, y2, dx, dy: y2 - y1, m, k: num(k), d: num(k - y2), mPar: par(m), passi: num(x - x1 - dx), valore: num(x) }),
    };
  }),
];
