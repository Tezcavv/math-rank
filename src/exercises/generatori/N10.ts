import testi from '../../../content/it/numeri/N10.json';
import { intero, scegli } from '../../domain/casuale';
import { conSegno, daA, generatore, mcmInteri, par, poli, ridotta, risultato, testiEsercizi } from '../aiuti';
import { frazioneLatex } from '../latex';
import { quoziente, razionale } from '../verifica/razionale';
import { fraz, propria } from './N04';

const t = testiEsercizi(testi);
/** Somma algebrica senza parentesi: 3-5+2. */
const somma = (...valori: number[]) => poli(...valori.map((valore) => [valore, ''] as const));

export const GENERATORI_N10 = [
  generatore('N10-temperatura', 1110, (casuale) => {
    const [a, b, c] = [-intero(casuale, 1, 9), intero(casuale, 4, 14), intero(casuale, 5, 19)];
    const valore = a + b - c;
    return {
      testo: t('temperatura', { a, b, c }),
      risposta: risultato(valore),
      soluzione: t('temperatura.sol', { passaggi: `${a} + ${b} - ${c} = ${a + b} - ${c} = ${valore}` }),
    };
  }),
  generatore('N10-somma', 1150, (casuale) => {
    const [a, b, c] = [conSegno(casuale, 2, 20), -intero(casuale, 2, 20), conSegno(casuale, 2, 20)];
    const [s1, s2] = [scegli(casuale, [1, -1]), scegli(casuale, [1, -1])];
    const segno = (s: number) => (s > 0 ? '+' : '-');
    const e = `${a} ${segno(s1)} ${par(b)} ${segno(s2)} ${par(c)}`;
    const valore = a + s1 * b + s2 * c;
    return {
      testo: t('calcola', { e }),
      risposta: risultato(valore),
      soluzione: t('somma.sol', { passaggi: `${e} = ${somma(a, s1 * b, s2 * c)} = ${valore}` }),
    };
  }),
  generatore('N10-prodotto', 1190, (casuale) => {
    const [a, c] = [conSegno(casuale, 2, 9), conSegno(casuale, 2, 6)];
    const b = -intero(casuale, 2, 9) * Math.abs(c);
    const e = `${par(a)} \\cdot ${par(b)} : ${par(c)}`;
    const valore = (a * b) / c;
    return {
      testo: t('calcola', { e }),
      risposta: risultato(valore),
      soluzione: t('prodotto.sol', {
        negativi: [a, b, c].filter((n) => n < 0).length,
        segno: t(valore > 0 ? 'positivo' : 'negativo'),
        passaggi: `${e} = ${a * b} : ${par(c)} = ${valore}`,
      }),
    };
  }),
  generatore('N10-potenze', 1260, (casuale) => {
    const [a, b, c] = [intero(casuale, 2, 9), intero(casuale, 2, 7), intero(casuale, 2, 4)];
    const [p, q, r] = [a * a, -(b * b), -(c ** 3)];
    const segno = scegli(casuale, ['+', '-']);
    const valore = p + q + (segno === '+' ? r : -r);
    const e = `(-${a})^2 - ${b}^2 ${segno} (-${c})^3`;
    return {
      testo: t('calcola', { e }),
      risposta: risultato(valore),
      soluzione: t('potenze.sol', {
        potenze: `(-${a})^2 = ${p}$; $-${b}^2 = ${q}$; $(-${c})^3 = ${r}`,
        passaggi: `${e} = ${somma(p, q, segno === '+' ? r : -r)} = ${valore}`,
      }),
    };
  }),
  generatore('N10-frazioni', 1350, (casuale) => {
    const [[a, b], [c, d], [g, f]] = [propria(casuale, 8), propria(casuale, 8), propria(casuale, 7, 3)];
    const m = mcmInteri(b, d);
    const [u, v] = [(-a * m) / b, (c * m) / d];
    if (u + v === 0) {
      // Frazioni opposte: la parentesi varrebbe zero, quindi si sottrae.
      const doppia = razionale(-2 * a, b);
      const valore = quoziente(doppia, razionale(-g, f));
      return {
        testo: t('calcola', { e: `\\left(-${fraz(a, b)} - ${fraz(c, d)}\\right) : \\left(-${fraz(g, f)}\\right)` }),
        risposta: ridotta(valore),
        soluzione: t('frazioni.sol', {
          parentesi: `-${fraz(a, b)} - ${fraz(c, d)} = ${frazioneLatex(doppia)}`,
          fine: `${frazioneLatex(doppia)} \\cdot \\left(-${fraz(f, g)}\\right) = ${frazioneLatex(valore)}`,
        }),
      };
    }
    const interno = razionale(u + v, m);
    const valore = quoziente(interno, razionale(-g, f));
    const parentesi = `-${fraz(a, b)} + ${fraz(c, d)}`;
    return {
      testo: t('calcola', { e: `\\left(${parentesi}\\right) : \\left(-${fraz(g, f)}\\right)` }),
      risposta: ridotta(valore),
      soluzione: t('frazioni.sol', {
        parentesi: `${parentesi} = ${fraz(somma(u, v), m)} = ${frazioneLatex(interno)}`,
        fine: `${frazioneLatex(interno)} \\cdot \\left(-${fraz(f, g)}\\right) = ${frazioneLatex(valore)}`,
      }),
    };
  }),
  generatore('N10-espressione', 1450, (casuale) => {
    // [(-a)² - b · (-c)] : (-d) - (-f)³, scegliendo prima il quoziente.
    const [a, d, f] = [intero(casuale, 2, 7), intero(casuale, 2, 6), intero(casuale, 2, 4)];
    const k = Math.floor((a * a) / d) + intero(casuale, 1, 4);
    const m = d * k - a * a;
    const b = scegli(casuale, daA(1, m).filter((n) => m % n === 0));
    const c = m / b;
    const interna = `(-${a})^2 - ${b} \\cdot (-${c})`;
    const valore = -k + f ** 3;
    return {
      testo: t('calcola', { e: `[${interna}] : (-${d}) - (-${f})^3` }),
      risposta: risultato(valore),
      soluzione: t('espressione.sol', {
        interna: `${interna} = ${a * a} + ${m} = ${d * k}`,
        divisione: `${d * k} : (-${d}) = -${k}`,
        potenza: `(-${f})^3 = -${f ** 3}`,
        fine: `-${k} - (-${f ** 3}) = -${k} + ${f ** 3} = ${valore}`,
      }),
    };
  }),
];
