import testi from '../../../content/it/algebra/A10.json';
import { intero, scegli } from '../../domain/casuale';
import { conSegno, daA, generatore, inForma, poli, risultato, testiEsercizi } from '../aiuti';
import { lineare, termineX } from '../latex';
import { fraz } from './N04';

const t = testiEsercizi(testi);
const frazioneAlgebrica = (valore: string) => inForma(valore, { tipo: 'frazione-algebrica' });
const nonZero = (min: number, max: number) => daA(min, max).filter((v) => v !== 0);
const x = (n: number) => lineare(1, n);

export const GENERATORI_A10 = [
  generatore('A10-semplifica', 1630, (casuale) => {
    // (x + a)(x + b) / (x + a)(x + c)
    const a = conSegno(casuale, 1, 6);
    const b = scegli(casuale, [-a, ...nonZero(-6, 6).filter((v) => v !== a)]);
    const c = scegli(casuale, nonZero(-6, 6).filter((v) => v !== a && v !== b));
    const sopra = poli([1, 'x^2'], [a + b, 'x'], [a * b, '']);
    const sotto = poli([1, 'x^2'], [a + c, 'x'], [a * c, '']);
    const e = fraz(sopra, sotto);
    const valore = fraz(x(b), x(c));
    return {
      testo: t('semplifica', { e }),
      risposta: frazioneAlgebrica(valore),
      soluzione: t('semplifica.sol', {
        comune: x(a), passaggi: `${e} = ${fraz(`(${x(a)})(${x(b)})`, `(${x(a)})(${x(c)})`)} = ${valore}`,
      }),
    };
  }),
  generatore('A10-equazione', 1670, (casuale) => {
    // n / (x + a) = k
    const [a, k] = [conSegno(casuale, 1, 9), scegli(casuale, nonZero(-6, 6).filter((v) => Math.abs(v) > 1))];
    const soluzione = scegli(casuale, nonZero(-9, 9).filter((v) => v + a !== 0));
    const n = k * (soluzione + a);
    return {
      testo: t('risolvi', { e: `${fraz(n, x(a))} = ${k}` }),
      risposta: risultato(soluzione, { incognita: 'x' }),
      soluzione: t('base.sol', {
        vietato: -a, d: x(a), p1: `${n} = ${k}(${x(a)})`, p2: `${termineX(k)} = ${n - k * a}`, valore: soluzione,
      }),
    };
  }),
  generatore('A10-somma', 1740, (casuale) => {
    // p/x + q/(x + c)
    const [p, q, c] = [intero(casuale, 1, 6), conSegno(casuale, 1, 6), conSegno(casuale, 1, 6)];
    const q1 = p + q === 0 ? -q : q;
    const e = `${fraz(p, 'x')} ${q1 < 0 ? '-' : '+'} ${fraz(Math.abs(q1), x(c))}`;
    const d = `x(${x(c)})`;
    const primo = `${p === 1 ? '' : p}(${x(c)})`;
    const uniti = p === 1 ? `${x(c)}${poli([1, 'z'], [q1, 'x']).slice(1)}` : `${primo}${poli([1, 'z'], [q1, 'x']).slice(1)}`;
    const valore = fraz(lineare(p + q1, p * c), d);
    return {
      testo: t('somma', { e }),
      risposta: frazioneAlgebrica(valore),
      soluzione: t('somma.sol', { d, passaggi: `${e} = ${fraz(uniti, d)} = ${valore}` }),
    };
  }),
  generatore('A10-due-frazioni', 1770, (casuale) => {
    // p/(x + a) = q/(x + b): x = (q·a - p·b)/(p - q)
    const [p, q] = [intero(casuale, 2, 9), intero(casuale, 2, 9)];
    const q1 = p === q ? q + 1 : q;
    const s = scegli(casuale, nonZero(-9, 9));
    // Si sceglie s + a multiplo di p, così anche s + b è intero.
    const m = scegli(casuale, [1, -1, 2].filter((v) => p * v !== s && q1 * v !== s));
    const [a, b] = [p * m - s, q1 * m - s];
    return {
      testo: t('risolvi', { e: `${fraz(p, x(a))} = ${fraz(q1, x(b))}` }),
      risposta: risultato(s, { incognita: 'x' }),
      soluzione: t('due.sol', {
        v1: -a, v2: -b,
        p1: `${p}(${x(b)}) = ${q1}(${x(a)})`,
        p2: `${lineare(p, p * b)} = ${lineare(q1, q1 * a)}`,
        p3: `${termineX(p - q1)} = ${q1 * a - p * b}`,
        valore: s,
      }),
    };
  }),
  generatore('A10-scarta', 1850, (casuale) => {
    // x²/(x - a) = ((a + b)x - ab)/(x - a): a va scartata, resta b.
    const a = conSegno(casuale, 1, 8);
    const b = scegli(casuale, nonZero(-8, 8).filter((v) => v !== a));
    const d = x(-a);
    const destra = lineare(a + b, -a * b);
    return {
      testo: t('scarta', { e: `${fraz('x^2', d)} = ${fraz(destra, d)}` }),
      risposta: risultato(b, { incognita: 'x' }),
      soluzione: t('scarta.sol', {
        a, b, p1: `x^2 = ${destra}`, p2: `(${x(-a)})(${x(-b)}) = 0`,
      }),
    };
  }),
  generatore('A10-tre-frazioni', 1940, (casuale) => {
    // p/(x - q) + r/(x + q) = c/(x² - q²)
    const [p, r, q] = [intero(casuale, 2, 6), intero(casuale, 2, 6), intero(casuale, 1, 6)];
    const s = scegli(casuale, nonZero(-9, 9).filter((v) => Math.abs(v) !== q && p * (v + q) + r * (v - q) !== 0));
    const c = p * (s + q) + r * (s - q);
    return {
      testo: t('risolvi', { e: `${fraz(p, x(-q))} + ${fraz(r, x(q))} = ${fraz(c, `x^2-${q * q}`)}` }),
      risposta: risultato(s, { incognita: 'x' }),
      soluzione: t('tre.sol', {
        q, fattori: `x^2-${q * q} = (${x(-q)})(${x(q)})`,
        p1: `${p}(${x(q)}) + ${r}(${x(-q)}) = ${c}`,
        p2: `${poli([p, 'x'], [p * q, ''], [r, 'x'], [-r * q, ''])} = ${c}`,
        p3: `${termineX(p + r)} = ${(p + r) * s}`, valore: s,
      }),
    };
  }),
];
