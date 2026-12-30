import testi from '../../../content/it/geometria/G28.json';
import { intero, scegli } from '../../domain/casuale';
import { generatore, risultato, testiEsercizi } from '../aiuti';
import { figura, parallele, poligono, puntoCon, scritta, segmento } from '../figure';
import { lineare } from '../latex';

const t = testiEsercizi(testi);

export const GENERATORI_G28 = [
  generatore('G28-una-trasversale', 1530, (casuale) => {
    const a = intero(casuale, 35, 80);
    const tipo = scegli(casuale, ['corrispondenti', 'alterni', 'coniugati'] as const);
    const valore = tipo === 'coniugati' ? 180 - a : a;
    return {
      testo: t(tipo, { a }),
      figura: figura(t('trasversale.fig', { a }), parallele(a, { sotto: `${a}°`, sopra: '?' }, tipo)),
      risposta: risultato(valore),
      soluzione: t(tipo === 'coniugati' ? 'coniugati.sol' : 'uguali.sol', { a, vicino: 180 - a, valore }),
    };
  }),
  generatore('G28-alterni-con-x', 1630, (casuale) => {
    const [x, m, n] = [intero(casuale, 8, 20), intero(casuale, 3, 5), intero(casuale, 1, 2)];
    const angolo = intero(casuale, 35, 80);
    const [e1, e2] = [lineare(m, angolo - m * x), lineare(n, angolo - n * x)];
    return {
      testo: t('alterniX', { e1, e2 }),
      risposta: risultato(x, { incognita: 'x' }),
      soluzione: t('alterniX.sol', { e1, e2, k: m - n, d: (m - n) * x, eq: lineare(m - n, 0), x }),
    };
  }),
  generatore('G28-coniugati-con-x', 1730, (casuale) => {
    const [x, m, n] = [intero(casuale, 8, 20), intero(casuale, 2, 4), intero(casuale, 1, 3)];
    const q = intero(casuale, 5, 25);
    const altro = 180 - (m * x + q);
    const [e1, e2] = [lineare(m, q), lineare(n, altro - n * x)];
    const noti = q + altro - n * x;
    return {
      testo: t('coniugatiX', { e1, e2 }),
      risposta: risultato(m * x + q),
      soluzione: t('coniugatiX.sol', { somma: lineare(m + n, noti), m, n: m + n, resto: 180 - noti, x, q, valore: m * x + q }),
    };
  }),
  generatore('G28-spezzata', 1830, (casuale) => {
    const [a, b] = [intero(casuale, 25, 65), intero(casuale, 25, 65)];
    const diretta = casuale() < 0.5;
    return {
      testo: t(diretta ? 'spezzata' : 'spezzataContrario', { a, b, p: a + b }),
      figura: figura(t('spezzata.fig'), segmento([0, 1], [2.4, 1]), segmento([0, 0], [2.4, 0]), { tipo: 'linea', punti: [[1.9, 1], [0.9, 0.45], [1.5, 0]] }, puntoCon('A', [1.9, 1], [0, 1]), puntoCon('B', [1.5, 0], [0, -1]), puntoCon('P', [0.9, 0.45], [-1, 0]), scritta('r', [2.4, 1], [1, 0]), scritta('s', [2.4, 0], [1, 0])),
      risposta: risultato(diretta ? a + b : b),
      soluzione: t(diretta ? 'spezzata.sol' : 'spezzataContrario.sol', { a, b, p: a + b, valore: diretta ? a + b : b }),
    };
  }),
  generatore('G28-bisettrici-e-parallela', 1930, (casuale) => {
    const [ab, ac] = [intero(casuale, 8, 25), intero(casuale, 8, 25)];
    const bc = intero(casuale, Math.abs(ab - ac) + 2, ab + ac - 2);
    return {
      testo: t('incentro', { ab, ac, bc }),
      figura: figura(t('incentro.fig', { ab, ac, bc }), poligono([[0, 0], [2, 0], [0.8, 1.5]], { vertici: ['B', 'C', 'A'] }), segmento([0, 0], [0.89, 0.53], true), segmento([2, 0], [0.89, 0.53], true), segmento([0.283, 0.53], [1.576, 0.53]), scritta('P', [0.89, 0.53], [0, 0.9]), scritta('D', [0.283, 0.53], [-0.9, 0]), scritta('E', [1.576, 0.53], [0.9, 0])),
      risposta: risultato(ab + ac),
      soluzione: t('incentro.sol', { ab, ac, valore: ab + ac }),
    };
  }),
];
