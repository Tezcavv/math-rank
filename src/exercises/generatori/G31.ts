import testi from '../../../content/it/geometria/G31.json';
import { type Casuale, intero, scegli } from '../../domain/casuale';
import { generatore, num, risultato, testiEsercizi } from '../aiuti';
import { angoloRetto, type Elemento, figura, poligono, scritta, segmento } from '../figure';

const t = testiEsercizi(testi);

export const GENERATORI_G31 = [
  generatore('G31-primo-teorema', 1640, (casuale) => {
    const [m, n, k] = simili(casuale);
    // Ipotenusa n²k, proiezione m²k, cateto mnk.
    const cateto = casuale() < 0.6;
    const valori = { ip: n * n * k, pr: m * m * k, ca: m * n * k, q: (m * n * k) ** 2 };
    return {
      testo: t(cateto ? 'cateto' : 'ipotenusa', valori),
      figura: figura(t('euclide.fig'), euclide()),
      risposta: risultato(cateto ? valori.ca : valori.ip),
      soluzione: t(cateto ? 'cateto.sol' : 'ipotenusa.sol', valori),
    };
  }),
  generatore('G31-secondo-teorema', 1730, (casuale) => {
    const [m, n, k] = simili(casuale);
    const altezza = casuale() < 0.5;
    const valori = { p: m * m * k, q: n * n * k, h: m * n * k, h2: (m * n * k) ** 2 };
    return {
      testo: t(altezza ? 'altezza' : 'proiezione', valori),
      figura: figura(t('euclide.fig'), euclide()),
      risposta: risultato(altezza ? valori.h : valori.q),
      soluzione: t(altezza ? 'altezza.sol' : 'proiezione.sol', valori),
    };
  }),
  generatore('G31-area', 1830, (casuale) => {
    const [m, n, k] = simili(casuale);
    const [p, q, h] = [2 * m * m * k, 2 * n * n * k, 2 * m * n * k];
    return {
      testo: t('area', { p, h }),
      risposta: risultato(((p + q) * h) / 2),
      soluzione: t('area.sol', { p, h, q, h2: h * h, ip: p + q, valore: num(((p + q) * h) / 2) }),
    };
  }),
  generatore('G31-perimetro', 1930, (casuale) => {
    // Un triangolo (a, b, c) ingrandito c volte: tutte le misure sono intere.
    const [a, b, c, k] = quadrati(casuale);
    const valori = { p: a * a * k, q: b * b * k, h: a * b * k, ip: c * c * k, c1: a * c * k, c2: b * c * k };
    return {
      testo: t('perimetro', valori),
      risposta: risultato(valori.ip + valori.c1 + valori.c2),
      soluzione: t('perimetro.sol', { ...valori, h2: valori.h ** 2, q1: valori.c1 ** 2, q2: valori.c2 ** 2, valore: num(valori.ip + valori.c1 + valori.c2) }),
    };
  }),
];

/** Numeri m < n primi tra loro e un moltiplicatore. */
function simili(casuale: Casuale): [m: number, n: number, k: number] {
  const [m, n] = scegli(casuale, [[1, 2], [1, 3], [2, 3], [3, 4], [2, 5], [3, 5], [4, 5]] as const);
  return [m, n, intero(casuale, 1, 6)];
}

/** Una terna e quante volte ingrandirla, senza arrivare a numeri scomodi. */
export function quadrati(casuale: Casuale): [a: number, b: number, c: number, k: number] {
  const [a, b, c] = casuale() < 0.75 ? [3, 4, 5] : [5, 12, 13];
  const k = intero(casuale, 1, c === 5 ? 14 : 3);
  return casuale() < 0.5 ? [a, b, c, k] : [b, a, c, k];
}

/** Triangolo rettangolo appoggiato sull'ipotenusa, con l'altezza. */
function euclide(): Elemento[] {
  return [
    ...poligono([[0, 0], [5, 0], [1.8, 2.4]], { vertici: ['B', 'C', 'A'], retti: [2] }),
    segmento([1.8, 0], [1.8, 2.4], true),
    angoloRetto([1.8, 0], [5, 0], [1.8, 2.4], 0.25),
    scritta('H', [1.8, 0], [0, -0.8]),
  ];
}
