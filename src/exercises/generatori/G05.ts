import testi from '../../../content/it/geometria/G05.json';
import { intero } from '../../domain/casuale';
import { daA, generatore, risultato, testiEsercizi } from '../aiuti';
import { type Elemento, figura, poligono, puntoCon, scritta, segmento, sposta, triangoloRettangolo } from '../figure';

const t = testiEsercizi(testi);

export const GENERATORI_G05 = [
  generatore('G05-spezzata', 620, (casuale) => {
    const [a, b, c] = [intero(casuale, 8, 35), intero(casuale, 8, 30), intero(casuale, 5, 30)];
    return {
      testo: t('spezzata', { a, b, c }),
      figura: figura(t('spezzata.fig', { a, b, c }), { tipo: 'linea', punti: [[0, 0], [1, 0.8], [2.2, 0.3], [3, 1.1]] }, scritta(`${a} cm`, [0.5, 0.4], [-0.7, 0.8]), scritta(`${b} cm`, [1.6, 0.55], [0.3, 1]), scritta(`${c} cm`, [2.6, 0.7], [1, -0.6])),
      risposta: risultato(a + b + c),
      soluzione: t('spezzata.sol', { a, b, c, s: a + b, valore: a + b + c }),
    };
  }),
  generatore('G05-punti-in-fila', 645, (casuale) => {
    const [n, d] = [intero(casuale, 4, 8), intero(casuale, 2, 10)];
    return {
      testo: t('punti', { n, d }),
      figura: figura(t('punti.fig', { n, d }), segmento([-0.5, 0], [n - 0.5, 0]), daA(0, n - 1).map((x): Elemento => ({ tipo: 'punto', in: [x, 0] })), scritta(`${d} cm`, [0.5, 0], [0, 1])),
      risposta: risultato((n - 1) * d),
      soluzione: t('punti.sol', { n, d, s: n - 1, valore: (n - 1) * d }),
    };
  }),
  generatore('G05-angoli-retti', 660, (casuale) => {
    const [r, tr] = [intero(casuale, 2, 7), intero(casuale, 2, 9)];
    return {
      testo: t('retti', { r, tr }),
      figura: figura(t('retti.fig'), poligono([[0, 0], [1.6, 0], [1.6, 1], [0, 1]], { retti: [0, 1, 2, 3] }), sposta(triangoloRettangolo(1.3, 1), 2.3, 0)),
      risposta: risultato(4 * r + tr),
      soluzione: t('retti.sol', { r, tr, p: 4 * r, valore: 4 * r + tr }),
    };
  }),
  generatore('G05-punto-medio', 690, (casuale) => {
    const m = intero(casuale, 6, 40);
    const d = intero(casuale, 2, m - 2);
    return {
      testo: t('medio', { tot: 2 * m, d }),
      figura: figura(t('medio.fig', { tot: 2 * m, d }), segmento([0, 0], [4, 0]), puntoCon('A', [0, 0], [0, 1]), puntoCon('M', [2, 0], [0, 1]), puntoCon('C', [2.9, 0], [0, 1]), puntoCon('B', [4, 0], [0, 1])),
      risposta: risultato(m + d),
      soluzione: t('medio.sol', { tot: 2 * m, m, d, valore: m + d }),
    };
  }),
];
