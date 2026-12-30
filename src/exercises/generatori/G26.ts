import testi from '../../../content/it/geometria/G26.json';
import { intero, scegli } from '../../domain/casuale';
import { daA, generatore, num, risultato, testiEsercizi } from '../aiuti';
import { cilindro, figura } from '../figure';
import { terna } from './G20';

const t = testiEsercizi(testi);

export const GENERATORI_G26 = [
  generatore('G26-rombo', 1450, (casuale) => {
    const [a, b, c] = terna(casuale, 12);
    return {
      testo: t('rombo', { p: 4 * c, d: 2 * a }),
      risposta: risultato(2 * a * b),
      soluzione: t('rombo.sol', { p: 4 * c, c, d: 2 * a, a, q: c * c - a * a, b, d2: 2 * b, valore: num(2 * a * b) }),
    };
  }),
  generatore('G26-pianta', 1465, (casuale) => {
    const [scala, a, b] = [scegli(casuale, [50, 100, 200]), intero(casuale, 4, 12), intero(casuale, 3, 9)];
    const [x, y] = [(a * scala) / 100, (b * scala) / 100];
    return {
      testo: t('pianta', { scala, a, b }),
      risposta: risultato(x * y),
      soluzione: t('pianta.sol', { scala, a, b, x: num(x), y: num(y), valore: num(x * y) }),
    };
  }),
  generatore('G26-tenda', 1480, (casuale) => {
    const [a, h, c] = terna(casuale, 4);
    const l = intero(casuale, 5, 30);
    return {
      testo: t('tenda', { c, base: 2 * a, l }),
      risposta: risultato(a * h * l),
      soluzione: t('tenda.sol', { c, base: 2 * a, a, q: c * c - a * a, h, area: a * h, l, valore: num(a * h * l) }),
    };
  }),
  generatore('G26-livello', 1495, (casuale) => {
    // Una sfera immersa in un cilindro: l'acqua sale di 4r³/3 : R².
    const [r, R, sale] = scegli(casuale, livelli());
    const h = intero(casuale, 2 * r, 2 * r + 12);
    return {
      testo: t('livello', { r, R, h }),
      figura: figura(t('livello.fig', { r, R, h }), cilindro(`${R} cm`, `${h} cm`)),
      risposta: risultato(h + sale),
      soluzione: t('livello.sol', { r, R, h, v: num((4 * r ** 3) / 3), base: R * R, sale: num(sale), valore: num(h + sale) }),
    };
  }),
];

/** Raggio della sfera, raggio del cilindro e aumento del livello, quando è un numero con al massimo due decimali. */
function livelli(): [number, number, number][] {
  return [3, 6].flatMap((r) =>
    daA(r + 1, 15).flatMap((R): [number, number, number][] => {
      const sale = (4 * r ** 3) / 3 / R ** 2;
      return Number.isInteger(sale * 100) ? [[r, R, sale]] : [];
    }),
  );
}
