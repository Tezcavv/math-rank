import testi from '../../../content/it/algebra/A08.json';
import { intero, scegli } from '../../domain/casuale';
import { conSegno, daA, generatore, inForma, mcdInteri, par, poli, testiEsercizi } from '../aiuti';
import { lineare } from '../latex';

const t = testiEsercizi(testi);
/** fattori: quanti fattori con la x, contando gli esponenti. */
const scomposto = (valore: string, fattori: number) => inForma(valore, { tipo: 'fattorizzata', fattori });

export const GENERATORI_A08 = [
  generatore('A08-raccoglimento', 1540, (casuale) => {
    const [k, m] = [intero(casuale, 1, 7), intero(casuale, 1, 3)];
    const a = intero(casuale, 1, 6);
    const b = scegli(casuale, daA(-9, 9).filter((v) => v !== 0 && mcdInteri(v, a) === 1));
    const potenza = (n: number) => (n === 1 ? 'x' : `x^${n}`);
    const e = poli([k * a, potenza(m + 1)], [k * b, potenza(m)]);
    const fattore = poli([k, potenza(m)]);
    const valore = `${fattore}(${lineare(a, b)})`;
    return {
      testo: t('scomponi', { e }),
      risposta: scomposto(valore, m + 1),
      soluzione: t('raccogli.sol', { fattore, passaggi: `${e} = ${valore}` }),
    };
  }),
  generatore('A08-differenza-quadrati', 1580, (casuale) => {
    const a = intero(casuale, 1, 9);
    const b = scegli(casuale, daA(1, 12).filter((v) => mcdInteri(v, a) === 1));
    const e = poli([a * a, 'x^2'], [-b * b, '']);
    const valore = `(${lineare(a, b)})(${lineare(a, -b)})`;
    return {
      testo: t('scomponi', { e }),
      risposta: scomposto(valore, 2),
      soluzione: t('differenza.sol', {
        p1: `${poli([a * a, 'x^2'])} = (${poli([a, 'x'])})^2`, p2: `${b * b} = ${b}^2`, passaggi: `${e} = ${valore}`,
      }),
    };
  }),
  generatore('A08-quadrato', 1640, (casuale) => {
    const a = intero(casuale, 1, 6);
    const b = scegli(casuale, daA(1, 9).filter((v) => mcdInteri(v, a) === 1)) * scegli(casuale, [1, -1]);
    const e = poli([a * a, 'x^2'], [2 * a * b, 'x'], [b * b, '']);
    const valore = `(${lineare(a, b)})^2`;
    return {
      testo: t('scomponi', { e }),
      risposta: scomposto(valore, 2),
      soluzione: t('quadrato.sol', {
        p1: `${poli([a * a, 'x^2'])} = (${poli([a, 'x'])})^2`,
        p2: `${b * b} = ${par(b)}^2`,
        p3: `${poli([2 * a * b, 'x'])} = 2 \\cdot ${poli([a, 'x'])} \\cdot ${par(b)}`,
        passaggi: `${e} = ${valore}`,
      }),
    };
  }),
  generatore('A08-trinomio', 1660, (casuale) => {
    const a = conSegno(casuale, 1, 9);
    const b = scegli(casuale, daA(-9, 9).filter((v) => v !== 0 && Math.abs(v) !== Math.abs(a)));
    const e = poli([1, 'x^2'], [a + b, 'x'], [a * b, '']);
    const valore = `(${lineare(1, a)})(${lineare(1, b)})`;
    return {
      testo: t('scomponi', { e }),
      risposta: scomposto(valore, 2),
      soluzione: t('trinomio.sol', { s: a + b, p: a * b, a, b, passaggi: `${e} = ${valore}` }),
    };
  }),
  generatore('A08-totale', 1750, (casuale) => {
    // k·x·(x + a)(x + b), oppure k·x·(x + a)²
    const k = intero(casuale, 1, 5);
    const a = conSegno(casuale, 1, 7);
    const b = scegli(casuale, [-a, a, conSegno(casuale, 1, 7)]);
    const interno = poli([1, 'x^2'], [a + b, 'x'], [a * b, '']);
    const e = poli([k, 'x^3'], [k * (a + b), 'x^2'], [k * a * b, 'x']);
    const fattore = poli([k, 'x']);
    const valore = a === b ? `${fattore}(${lineare(1, a)})^2` : `${fattore}(${lineare(1, a)})(${lineare(1, b)})`;
    return {
      testo: t('scomponi', { e }),
      risposta: scomposto(valore, 3),
      soluzione: t('totale.sol', { fattore, passaggi: `${e} = ${fattore}(${interno}) = ${valore}` }),
    };
  }),
  generatore('A08-coefficiente', 1840, (casuale) => {
    // (dx + n)(x + m)
    const d = intero(casuale, 2, 5);
    const n = scegli(casuale, daA(-7, 7).filter((v) => v !== 0 && mcdInteri(v, d) === 1));
    const m = scegli(casuale, daA(-6, 6).filter((v) => v !== 0 && d * v + n !== 0));
    const e = poli([d, 'x^2'], [d * m + n, 'x'], [n * m, '']);
    const comune = `(${lineare(1, m)})`;
    const secondo = `${n < 0 ? '-' : '+'} ${Math.abs(n) === 1 ? '' : Math.abs(n)}${comune}`;
    const valore = `(${lineare(d, n)})${comune}`;
    return {
      testo: t('scomponi', { e }),
      risposta: scomposto(valore, 2),
      soluzione: t('coefficiente.sol', {
        d, c: par(n * m), s: d * m + n, p: d * n * m, u: d * m, v: n,
        spezzato: `${e} = ${poli([d, 'x^2'], [d * m, 'x'], [n, 'x'], [n * m, ''])}`,
        passaggi: `${d}x${comune} ${secondo} = ${valore}`,
      }),
    };
  }),
  generatore('A08-quarto-grado', 1940, (casuale) => {
    // x⁴ - (a² + b²)x² + a²b² = (x² - a²)(x² - b²)
    const a = intero(casuale, 1, 8);
    const b = intero(casuale, a + 1, 10);
    const [q, r] = [a * a, b * b];
    const e = poli([1, 'x^4'], [-(q + r), 'x^2'], [q * r, '']);
    const valore = `(x+${a})(x-${a})(x+${b})(x-${b})`;
    return {
      testo: t('scomponi', { e }),
      risposta: scomposto(valore, 4),
      soluzione: t('quarto.sol', { s: -(q + r), p: q * r, q: -q, r: -r, primo: `${e} = (x^2-${q})(x^2-${r})`, passaggi: `(x^2-${q})(x^2-${r}) = ${valore}` }),
    };
  }),
];
