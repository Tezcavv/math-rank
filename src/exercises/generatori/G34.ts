import testi from '../../../content/it/geometria/G34.json';
import { intero, scegli } from '../../domain/casuale';
import { conSegno, generatore, par, poli, ridotta, risultato, testiEsercizi } from '../aiuti';
import { coordinate, type Punto } from '../figure';
import { frazioneLatex, lineare } from '../latex';
import { razionale } from '../verifica/razionale';

const t = testiEsercizi(testi);

export const GENERATORI_G34 = [
  generatore('G34-coefficiente', 1630, (casuale) => {
    const [a, b, c] = [conSegno(casuale, 1, 9), conSegno(casuale, 2, 9), conSegno(casuale, 1, 9)];
    const perpendicolare = casuale() < 0.5;
    const m = razionale(-a, b);
    const valore = perpendicolare ? razionale(b, a) : m;
    return {
      testo: t(perpendicolare ? 'perpendicolare' : 'parallela', { r: poli([a, 'x'], [b, 'y'], [c, '']) }),
      risposta: ridotta(valore),
      soluzione: t(perpendicolare ? 'perpendicolare.sol' : 'parallela.sol', { a: par(a), b: par(b), m: frazioneLatex(m), valore: frazioneLatex(valore) }),
    };
  }),
  generatore('G34-passaggio', 1730, (casuale) => {
    const [m, x, q0] = [conSegno(casuale, 1, 5), conSegno(casuale, 1, 5), intero(casuale, -9, 9)];
    const perpendicolare = casuale() < 0.5;
    // Per la perpendicolare x è un multiplo di m, così la quota resta intera.
    const [px, py] = [perpendicolare ? m * x : x, intero(casuale, -6, 6)];
    const mx = perpendicolare ? -x : m * x;
    return {
      testo: t(perpendicolare ? 'passaPerpendicolare' : 'passaParallela', { r: lineare(m, q0), p: coordinate([px, py]) }),
      risposta: risultato(py - mx),
      soluzione: t(perpendicolare ? 'passaPerpendicolare.sol' : 'passaParallela.sol', { m, inv: frazioneLatex(razionale(-1, m)), x: par(px), y: py, mx, pmx: par(mx), valore: py - mx }),
    };
  }),
  generatore('G34-distanza', 1830, (casuale) => {
    const [a0, b0, n] = scegli(casuale, [[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 6, 10], [6, 8, 10]] as const);
    const [a, b] = [a0, casuale() < 0.5 ? b0 : -b0];
    const [x, y, d] = [intero(casuale, -5, 5), intero(casuale, -5, 5), intero(casuale, 1, 6)];
    const segno = casuale() < 0.5 ? 1 : -1;
    const c = segno * d * n - a * x - b * y;
    return {
      testo: t('distanza', { r: poli([a, 'x'], [b, 'y'], [c, '']), p: coordinate([x, y]) }),
      risposta: risultato(d),
      soluzione: t('distanza.sol', { a, b: par(b), x: par(x), y: par(y), c: par(c), s: segno * d * n, as: d * n, q: n * n, n, valore: d }),
    };
  }),
  generatore('G34-piede', 1930, (casuale) => {
    const h: Punto = [intero(casuale, -4, 4), intero(casuale, -4, 4)];
    const m = conSegno(casuale, 1, 4);
    const k = conSegno(casuale, 1, 3);
    // Muovendosi di -m in x e di 1 in y si resta perpendicolari alla retta di pendenza m.
    const p: Punto = [h[0] - m * k, h[1] + k];
    const q = h[1] - m * h[0];
    return {
      testo: t('piede', { r: lineare(m, q), p: coordinate(p) }),
      risposta: { modo: 'coppia', valori: [String(h[0]), String(h[1])], incognite: ['x', 'y'] },
      soluzione: t('piede.sol', {
        r: lineare(m, q), inv: frazioneLatex(razionale(-1, m)), px: p[0], py: p[1],
        somma: poli([1, 'x'], [m, 'y']), c: p[0] + m * p[1], sost: lineare(m * m + 1, m * q), x: h[0], y: h[1], m, hx: par(h[0]), q: par(q),
      }),
    };
  }),
];
