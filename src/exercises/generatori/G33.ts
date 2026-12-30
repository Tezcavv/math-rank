import testi from '../../../content/it/geometria/G33.json';
import { intero, mescola, scegli } from '../../domain/casuale';
import { daA, generatore, num, risultato, testiEsercizi } from '../aiuti';
import { figura, poligono, scritta, segmento } from '../figure';

const t = testiEsercizi(testi);

export const GENERATORI_G33 = [
  generatore('G33-lati-incrociati', 1640, (casuale) => {
    const [p, q] = mescola(casuale, daA(2, 7)).slice(0, 2) as [number, number];
    const [a, b] = [intero(casuale, 1, 5), intero(casuale, 2, 7)];
    const valori = { ao: p * a, oc: q * a, ab: p * b, valore: q * b };
    return {
      testo: t('incrocio', valori),
      figura: figura(t('incrocio.fig', valori), poligono([[0, 1.2], [1, 0.55], [1.1, 1.4]]), poligono([[1, 0.55], [2.2, -0.23], [0.88, -0.47]]), scritta('A', [0, 1.2], [-0.9, 0]), scritta('B', [1.1, 1.4], [0.7, 0.7]), scritta('O', [1, 0.55], [1.2, 0.1]), scritta('C', [2.2, -0.23], [0.9, 0]), scritta('D', [0.88, -0.47], [-0.7, -0.7])),
      risposta: risultato(q * b),
      soluzione: t('incrocio.sol', valori),
    };
  }),
  generatore('G33-aree', 1740, (casuale) => {
    const [p, q] = scegli(casuale, [[1, 2], [2, 3], [3, 4], [2, 5], [3, 5], [4, 5]] as const);
    const [k, u] = [intero(casuale, 1, 5), intero(casuale, 1, 6)];
    const valori = { p: p * u, q: q * u, a: p * p * k, b: q * q * k };
    const area = casuale() < 0.5;
    return {
      testo: t(area ? 'aree' : 'lati', valori),
      risposta: risultato(area ? valori.b : valori.q),
      soluzione: t(area ? 'aree.sol' : 'lati.sol', { ...valori, fp: p, fq: q, p2: p * p, q2: q * q, k }),
    };
  }),
  generatore('G33-trapezio-avanzato', 1840, (casuale) => {
    const [p, q] = scegli(casuale, [[1, 2], [1, 3], [2, 3], [3, 4], [2, 5], [3, 5], [4, 5]] as const);
    const k = intero(casuale, 1, 9);
    const u = intero(casuale, 1, 4);
    const [ad, db] = [p * u, (q - p) * u];
    return {
      testo: t('taglio', { ad, db, area: q * q * k }),
      figura: figura(t('taglio.fig'), poligono([[0, 0], [2, 0], [0.8, 1.5]], { vertici: ['B', 'C', 'A'] }), segmento([0.32, 0.6], [1.52, 0.6]), scritta('D', [0.32, 0.6], [-0.9, 0]), scritta('E', [1.52, 0.6], [0.9, 0])),
      risposta: risultato((q * q - p * p) * k),
      soluzione: t('taglio.sol', { ad, db, p, q, p2: p * p, q2: q * q, area: q * q * k, piccola: p * p * k, valore: (q * q - p * p) * k }),
    };
  }),
  generatore('G33-quadrato-inscritto', 1930, (casuale) => {
    // Base ps, altezza qs con s = p + q: il lato del quadrato è pq per il moltiplicatore.
    const [p, q] = mescola(casuale, daA(1, 7)).slice(0, 2) as [number, number];
    const k = intero(casuale, 1, 3);
    const [b, h, l] = [p * (p + q) * k, q * (p + q) * k, p * q * k];
    return {
      testo: t('quadrato', { b, h }),
      figura: figura(t('quadrato.fig', { b, h }), poligono([[0, 0], [2, 0], [0.8, 2]]), poligono([[0.4, 0], [1.4, 0], [1.4, 1], [0.4, 1]])),
      risposta: risultato(l),
      soluzione: t('quadrato.sol', { b, h, s: b + h, p: num(b * h), valore: l }),
    };
  }),
];
