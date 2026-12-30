import testi from '../../../content/it/geometria/G27.json';
import { intero } from '../../domain/casuale';
import { generatore, risultato, testiEsercizi } from '../aiuti';
import { figura, poligono, scritta, segmento } from '../figure';
import { lineare } from '../latex';
import { terna } from './G20';

const t = testiEsercizi(testi);

export const GENERATORI_G27 = [
  // Quattro possibilità: indovinando si vince una volta su quattro.
  generatore(
    'G27-criterio',
    1520,
    (casuale) => {
      const corretta = intero(casuale, 0, 3);
      const [a, b, c] = [intero(casuale, 5, 12), intero(casuale, 6, 12), intero(casuale, 7, 12)];
      const [p, q] = [intero(casuale, 35, 80), intero(casuale, 35, 80)];
      return {
        testo: t(`dati.${corretta}` as 'dati.0', { a, b, c, p, q, terzo: 180 - p - q }),
        risposta: { modo: 'scelta', opzioni: [t('primo'), t('secondo'), t('terzo'), t('nessuno')], corretta },
        soluzione: t(`dati.sol.${corretta}` as 'dati.sol.0'),
      };
    },
    false,
  ),
  generatore('G27-lati', 1540, (casuale) => {
    const [x, m] = [intero(casuale, 2, 12), intero(casuale, 2, 6)];
    const q = intero(casuale, Math.max(-9, 3 - m * x), 9);
    const valori = { e: lineare(m, q), lato: m * x + q, x };
    return { testo: t('lati', valori), risposta: risultato(x, { incognita: 'x' }), soluzione: t('lati.sol', valori) };
  }),
  generatore('G27-angoli', 1630, (casuale) => {
    const [a, b, m] = [intero(casuale, 30, 75), intero(casuale, 35, 80), intero(casuale, 2, 5)];
    const c = 180 - a - b;
    const x = intero(casuale, 3, Math.floor((c - 1) / m));
    return {
      testo: t('angoli', { a, b, e: lineare(m, c - m * x) }),
      risposta: risultato(x, { incognita: 'x' }),
      soluzione: t('angoli.sol', { a, b, c, e: lineare(m, c - m * x), x }),
    };
  }),
  generatore('G27-isoscele', 1730, (casuale) => {
    const x = intero(casuale, 3, 10);
    const [m, n] = [intero(casuale, 3, 5), intero(casuale, 1, 2)];
    const q = intero(casuale, 1, 6);
    const lato = m * x + q;
    const base = intero(casuale, 4, 2 * lato - 3);
    return {
      testo: t('isoscele', { e1: lineare(m, q), e2: lineare(n, lato - n * x), base }),
      figura: figura(t('isoscele.fig'), poligono([[0, 0], [1.4, 0], [0.7, 1.3]], { vertici: ['B', 'C', 'A'] })),
      risposta: risultato(2 * lato + base),
      soluzione: t('isoscele.sol', { e1: lineare(m, q), e2: lineare(n, lato - n * x), x, m, q, k: m - n, d: (m - n) * x, lato, base, valore: 2 * lato + base }),
    };
  }),
  generatore('G27-altezza', 1830, (casuale) => {
    const [a, h, c] = terna(casuale, 12);
    return {
      testo: t('altezza', { c, p: 2 * c + 2 * a, h }),
      figura: figura(t('altezza.fig', { c, h }), poligono([[0, 0], [1.4, 0], [0.7, 1.3]], { vertici: ['B', 'C', 'A'], lati: ['', '', `${c} cm`] }), segmento([0.7, 0], [0.7, 1.3], true), scritta('H', [0.7, 0], [0, -0.8])),
      risposta: risultato(a),
      soluzione: t('altezza.sol', { c, p: 2 * c + 2 * a, doppio: 2 * c, base: 2 * a, valore: a }),
    };
  }),
  generatore('G27-due-isosceli', 1930, (casuale) => {
    // Con b da 45° in su il triangolo ACD non si chiude.
    const b = intero(casuale, 18, 43);
    const tuttoAngolo = casuale() < 0.5;
    return {
      testo: t(tuttoAngolo ? 'due' : 'dueInterno', { b }),
      figura: figura(t('due.fig', { b }), poligono([[0, 0], [2.2, 0], [1.6, 0.95]], { vertici: ['B', 'C', 'A'] }), segmento([1.08, 0], [1.6, 0.95]), scritta('D', [1.08, 0], [0, -0.8]), scritta(`${b}°`, [0.42, 0.11])),
      risposta: risultato(180 - (tuttoAngolo ? 3 : 4) * b),
      soluzione: t(tuttoAngolo ? 'due.sol' : 'dueInterno.sol', { b, doppio: 2 * b, valore: 180 - (tuttoAngolo ? 3 : 4) * b }),
    };
  }),
];
