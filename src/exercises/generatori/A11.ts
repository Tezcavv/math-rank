import testi from '../../../content/it/algebra/A11.json';
import { intero, scegli } from '../../domain/casuale';
import { conSegno, daA, euro, generatore, mcmInteri, par, poli, risultato, testiEsercizi } from '../aiuti';
import { lineare, termineX } from '../latex';
import type { RispostaAttesa } from '../verifica';

const t = testiEsercizi(testi);
const coppia = (x: number, y: number): RispostaAttesa => ({
  modo: 'coppia',
  valori: [String(x), String(y)],
  incognite: ['x', 'y'],
});
const membro = (a: number, b: number) => poli([a, 'x'], [b, 'y']);

export const GENERATORI_A11 = [
  generatore('A11-sostituzione', 1550, (casuale) => {
    const [x, y] = [conSegno(casuale, 1, 6), conSegno(casuale, 1, 8)];
    const a = conSegno(casuale, 1, 4);
    const b = y - a * x;
    const d = intero(casuale, 1, 4);
    const c = scegli(casuale, daA(-5, 6).filter((v) => v !== 0 && ![0, 1].includes(v + a * d)));
    const n = c * x + d * y;
    const destra = lineare(a, b);
    const conParentesi = `${termineX(c)} + ${d === 1 ? '' : d}(${destra}) = ${n}`;
    return {
      testo: t('risolvi', { e1: `y = ${destra}`, e2: `${membro(c, d)} = ${n}` }),
      risposta: coppia(x, y),
      soluzione: t('sostituzione.sol', {
        p1: conParentesi,
        p2: `${termineX(c + a * d)} = ${n - d * b}`,
        p3: `${Math.abs(a) === 1 ? (a < 0 ? `-${par(x)}` : x) : `${a} \\cdot ${par(x)}`}${b === 0 ? '' : b > 0 ? ` + ${b}` : ` - ${-b}`}`,
        x, y,
      }),
    };
  }),
  generatore('A11-riduzione', 1640, (casuale) => {
    const [x, y] = [conSegno(casuale, 1, 7), conSegno(casuale, 1, 7)];
    const [a, b] = [intero(casuale, 2, 6), intero(casuale, 2, 5)];
    const d = scegli(casuale, daA(2, 5).filter((v) => v !== b));
    const m = mcmInteri(b, d);
    const [m1, m2] = [m / b, m / d];
    const c = scegli(casuale, daA(1, 7).filter((v) => Math.abs(m1 * a - m2 * v) > 1));
    const [n1, n2] = [a * x + b * y, c * x + d * y];
    return {
      testo: t('risolvi', { e1: `${membro(a, b)} = ${n1}`, e2: `${membro(c, d)} = ${n2}` }),
      risposta: coppia(x, y),
      soluzione: t('riduzione.sol', {
        m1, m2, x, y,
        p1: `${membro(m1 * a, m)} = ${m1 * n1}`,
        p2: `${membro(m2 * c, m)} = ${m2 * n2}`,
        p3: `${termineX(m1 * a - m2 * c)} = ${m1 * n1 - m2 * n2}`,
        p4: `${a} \\cdot ${par(x)} + ${b}y = ${n1}`,
      }),
    };
  }),
  generatore('A11-problema', 1750, (casuale) => {
    // Prezzi in decimi di euro.
    const [caffe, cornetto] = [intero(casuale, 10, 16), intero(casuale, 11, 24)];
    const [a, b] = [intero(casuale, 2, 5), intero(casuale, 2, 5)];
    const c = scegli(casuale, daA(2, 6).filter((v) => v !== a));
    const d = scegli(casuale, daA(2, 6).filter((v) => a * v !== b * c));
    const [s1, s2] = [(a * caffe + b * cornetto) / 10, (c * caffe + d * cornetto) / 10];
    return {
      testo: t('bar', { a, b, c, d, s1: euro(s1), s2: euro(s2) }),
      risposta: risultato(cornetto / 10),
      soluzione: t('bar.sol', {
        e1: `${membro(a, b)} = ${euro(s1)}`, e2: `${membro(c, d)} = ${euro(s2)}`, x: euro(caffe / 10), y: euro(cornetto / 10),
      }),
    };
  }),
  generatore(
    'A11-quante-soluzioni',
    1720,
    (casuale) => {
      const caso = intero(casuale, 0, 2);
      const [a, b, n] = [intero(casuale, 1, 6), conSegno(casuale, 1, 6), conSegno(casuale, 1, 9)];
      const k = scegli(casuale, [2, 3, -2, -3]);
      const [c, d] = [k * a, caso === 0 ? -k * b : k * b];
      const f = caso === 1 ? k * n + conSegno(casuale, 1, 5) : k * n;
      const nome = (['una', 'nessuna', 'infinite'] as const)[caso]!;
      return {
        testo: t('quante', { e1: `${membro(a, b)} = ${n}`, e2: `${membro(c, d)} = ${f}` }),
        risposta: { modo: 'scelta', opzioni: [t('una'), t('nessuna'), t('infinite')], corretta: caso },
        soluzione: t(`${nome}.sol`, { a, b: par(b), c: par(c), d: par(d), k, atteso: k * n, f }),
      };
    },
    false,
  ),
  generatore('A11-frazioni', 1840, (casuale) => {
    // x/m + y/n = p e ax + by = q
    const [m, n] = scegli(casuale, [[2, 3], [3, 2], [2, 5], [3, 4], [4, 3], [3, 5], [5, 2], [4, 6], [6, 4]] as const);
    const mcm = mcmInteri(m, n);
    const [f, g] = [mcm / m, mcm / n];
    const [x, y] = [m * conSegno(casuale, 1, 3), n * conSegno(casuale, 1, 3)];
    const b = intero(casuale, 2, 5);
    const a = scegli(casuale, daA(1, 6).filter((v) => f * b - g * v !== 0));
    const [p, q] = [x / m + y / n, a * x + b * y];
    const k = f * b - g * a;
    return {
      testo: t('risolvi', { e1: `\\frac{x}{${m}} + \\frac{y}{${n}} = ${p}`, e2: `${membro(a, b)} = ${q}` }),
      risposta: coppia(x, y),
      soluzione: t('frazioni.sol', {
        mcm, b, g, x, y,
        p1: `${membro(f, g)} = ${mcm * p}`,
        p2: `${membro(f * b, g * b)} = ${mcm * p * b}`,
        p3: `${membro(a * g, g * b)} = ${q * g}`,
        p4: `${termineX(k)} = ${k * x}`,
        p5: `${a === 1 ? '' : `${a} \\cdot `}${par(x)} + ${b}y = ${q}`,
      }),
    };
  }),
  generatore('A11-miscela', 1940, (casuale) => {
    // x litri al p% e y litri al q% danno v litri al r%.
    const p = 5 * intero(casuale, 2, 8);
    const w = intero(casuale, 3, 9);
    const u = intero(casuale, 1, w - 1);
    const k = intero(casuale, 2, 6);
    const [q, v, x] = [p + 5 * w, w * k, u * k];
    const r = q - 5 * u;
    return {
      testo: t('miscela', { p, q, r, v }),
      risposta: risultato(x, { incognita: 'x' }),
      soluzione: t('miscela.sol', { p, q, r, v, tot: r * v, qv: q * v, d: `${p - q}x`, m: r * v - q * v, valore: x }),
    };
  }),
];
