import testi from '../../../content/it/geometria/G30.json';
import { intero } from '../../domain/casuale';
import { generatore, risultato, testiEsercizi } from '../aiuti';
import { angoloRetto, cerchio, figura, poligono, scritta, segmento, verso } from '../figure';
import { lineare } from '../latex';
import { terna } from './G20';

const t = testiEsercizi(testi);

export const GENERATORI_G30 = [
  generatore('G30-angolo-alla-circonferenza', 1540, (casuale) => {
    const a = intero(casuale, 25, 80);
    const alCentro = casuale() < 0.5;
    return {
      testo: t(alCentro ? 'centro' : 'circonferenza', { a, doppio: 2 * a }),
      figura: figura(t('angolo.fig'), cerchio(), { tipo: 'linea', punti: [verso([0, 0], 215, 1), [0, 0], verso([0, 0], 325, 1)] }, { tipo: 'linea', punti: [verso([0, 0], 215, 1), verso([0, 0], 100, 1), verso([0, 0], 325, 1)] }, scritta('A', verso([0, 0], 215, 1), [-0.8, -0.6]), scritta('B', verso([0, 0], 325, 1), [0.8, -0.6]), scritta('C', verso([0, 0], 100, 1), [0, 0.9]), scritta('O', [0, 0], [0, 0.9])),
      risposta: risultato(alCentro ? 2 * a : a),
      soluzione: t(alCentro ? 'centro.sol' : 'circonferenza.sol', { a, doppio: 2 * a }),
    };
  }),
  generatore('G30-corda', 1630, (casuale) => {
    const [d, meta, r] = terna(casuale, 6);
    const chiedeCorda = casuale() < 0.5;
    return {
      testo: t(chiedeCorda ? 'corda' : 'distanza', { r, d, corda: 2 * meta }),
      figura: figura(t(chiedeCorda ? 'corda.fig' : 'distanza.fig', { r, d, corda: 2 * meta }), cerchio(), segmento([-0.8, -0.6], [0.8, -0.6]), segmento([0, 0], [0, -0.6], true), segmento([0, 0], [0.8, -0.6]), angoloRetto([0, -0.6], [1, -0.6], [0, 0], 0.1), scritta('O', [0, 0], [0, 0.9])),
      risposta: risultato(chiedeCorda ? 2 * meta : d),
      soluzione: t(chiedeCorda ? 'corda.sol' : 'distanza.sol', { r, d, meta, corda: 2 * meta, q: chiedeCorda ? meta * meta : d * d }),
    };
  }),
  generatore('G30-tangenti', 1730, (casuale) => {
    const lunghezza = casuale() < 0.5;
    const [r, tangente, distanza] = terna(casuale, 6);
    const angolo = intero(casuale, 30, 110);
    return {
      testo: lunghezza ? t('tangente', { r, distanza }) : t('angoloTangenti', { angolo }),
      figura: figura(t(lunghezza ? 'tangente.fig' : 'angoloTangenti.fig', { r, distanza, angolo }), cerchio(), segmento([0, 0], verso([0, 0], 60, 1)), segmento([0, 0], verso([0, 0], -60, 1)), { tipo: 'linea', punti: [verso([0, 0], 60, 1), [2, 0], verso([0, 0], -60, 1)] }, segmento([0, 0], [2, 0], true), angoloRetto(verso([0, 0], 60, 1), [0, 0], [2, 0], 0.12), angoloRetto(verso([0, 0], -60, 1), [0, 0], [2, 0], 0.12), scritta('O', [0, 0], [-0.9, 0]), scritta('P', [2, 0], [0.9, 0]), scritta('A', verso([0, 0], 60, 1), [0.3, 0.9]), scritta('B', verso([0, 0], -60, 1), [0.3, -0.9])),
      risposta: risultato(lunghezza ? tangente : 180 - angolo),
      soluzione: lunghezza ? t('tangente.sol', { r, distanza, q: tangente * tangente, valore: tangente }) : t('angoloTangenti.sol', { angolo, valore: 180 - angolo }),
    };
  }),
  generatore('G30-quadrilatero-inscritto', 1830, (casuale) => {
    const [x, m, n] = [intero(casuale, 10, 25), intero(casuale, 2, 3), intero(casuale, 1, 3)];
    const q = intero(casuale, 5, 25);
    const primo = m * x + q;
    const [e1, e2] = [lineare(m, q), lineare(n, 180 - primo - n * x)];
    const noti = q + 180 - primo - n * x;
    return {
      testo: t('inscritto', { e1, e2 }),
      figura: figura(t('inscritto.fig', { e1, e2 }), cerchio(), poligono([200, 320, 40, 110].map((g) => verso([0, 0], g, 1)), { vertici: ['A', 'B', 'C', 'D'] })),
      risposta: risultato(primo),
      soluzione: t('inscritto.sol', { somma: lineare(m + n, noti), resto: 180 - noti, n: m + n, x, m, q, valore: primo }),
    };
  }),
  generatore('G30-cerchio-inscritto', 1930, (casuale) => {
    const [a, b, c] = terna(casuale, 12);
    return {
      testo: t('incerchio', { a, b }),
      figura: figura(t('incerchio.fig', { a, b }), poligono([[0, 0], [4, 0], [0, 3]], { lati: [`${a} cm`, '', `${b} cm`], retti: [0] }), { tipo: 'ellisse', centro: [1, 1], rx: 1, ry: 1 }, { tipo: 'punto', in: [1, 1] }),
      risposta: risultato((a + b - c) / 2),
      soluzione: t('incerchio.sol', { a, b, c, q: c * c, d: a + b - c, valore: (a + b - c) / 2 }),
    };
  }),
];
