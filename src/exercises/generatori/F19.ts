import testi from '../../../content/it/funzioni/F19.json';
import { type Casuale, intero, scegli } from '../../domain/casuale';
import { conSegno, generatore, par, risultato, testiEsercizi } from '../aiuti';
import { coordinate, figura, piano, type Punto, puntoCon } from '../figure';
import { curva } from '../grafici';
import { lineare } from '../latex';
import { disequazione } from './A09';
import { soluzioniDi, trinomio } from './A12';

const t = testiEsercizi(testi);

export const GENERATORI_F19 = [
  generatore('F19-intersezioni', 1640, (casuale) => {
    const { p, q, f, g, base, figura } = incontro(casuale);
    return {
      testo: `${base} ${t('intersezioni')}`,
      figura,
      risposta: soluzioniDi(String(p), String(q)),
      soluzione: t('intersezioni.sol', { e: `${f} = ${g}`, p, q }),
    };
  }),
  generatore('F19-quante-soluzioni', 1730, (casuale) => {
    const [v, y, s] = [conSegno(casuale, 1, 5), intero(casuale, -9, 9), scegli(casuale, [1, -1])];
    const f = trinomio(s, -2 * s * v, s * v * v + y);
    const valore = `k ${s > 0 ? '>' : '<'} ${y}`;
    return {
      testo: t('quante', { f }),
      risposta: { modo: 'disequazione', soluzione: valore, incognita: 'k' },
      soluzione: t(s > 0 ? 'quanteSu.sol' : 'quanteGiu.sol', { v, y, valore }),
    };
  }),
  generatore('F19-chi-sta-sopra', 1830, (casuale) => {
    const { p, q, f, g, base, figura } = incontro(casuale);
    const minore = casuale() < 0.5;
    const valore = minore ? `${p} \\le x \\le ${q}` : `x < ${p} \\lor x > ${q}`;
    return {
      testo: `${base} ${t('disequazione', { e: `${f} ${minore ? '\\le' : '>'} ${g}` })}`,
      figura,
      risposta: disequazione(valore),
      soluzione: t(minore ? 'minore.sol' : 'maggiore.sol', { p, q, valore }),
    };
  }),
  generatore('F19-un-solo-punto', 1930, (casuale) => {
    // x² + bx + c e mx + q si toccano in un punto solo, di ascissa v.
    const [v, m, c] = [conSegno(casuale, 1, 6), conSegno(casuale, 1, 6), intero(casuale, -9, 9)];
    const b = m - 2 * v;
    const q = c - v * v;
    const d = b - m;
    return {
      testo: t('tangente', { f: trinomio(1, b, c), g: `${lineare(m, 0)} + q` }),
      risposta: risultato(q, { incognita: 'q' }),
      soluzione: t('tangente.sol', { d, e: `${trinomio(1, d, 0)}${c === 0 ? '' : c > 0 ? ` + ${c}` : ` - ${-c}`} - q`, delta: `${par(d)}^2 - 4 \\cdot (${c === 0 ? '-q' : `${c} - q`}) = 0`, meta: `${c === 0 ? '-q' : `${c} - q`} = ${v * v}`, q }),
    };
  }),
];

/** Parabola x² + bx + c e retta mx + q che si incontrano in p e in q, dentro il disegno. */
function incontro(casuale: Casuale) {
  for (;;) {
    const p = intero(casuale, -4, 2);
    const q = p + intero(casuale, 2, 5);
    const [m, n] = [intero(casuale, -2, 2), intero(casuale, -4, 4)];
    const retta = (x: number) => m * x + n;
    if (q > 5 || Math.abs(retta(p)) > 7 || Math.abs(retta(q)) > 7 || m === 0) continue;
    const parabola = (x: number) => (x - p) * (x - q) + retta(x);
    if (parabola((p + q - m) / 2) < -8) continue;
    const [f, g] = [trinomio(1, m - p - q, p * q + n), lineare(m, n)];
    const punti: [Punto, Punto] = [[p, retta(p)], [q, retta(q)]];
    return {
      p, q, f, g,
      base: t('base', { f, g }),
      figura: figura(t('fig', { a: coordinate(punti[0]), b: coordinate(punti[1]) }), piano(-8, 8), curva(parabola, -8, 8), curva(retta, -8, 8), punti.flatMap((punto) => puntoCon('', punto))),
    };
  }
}
