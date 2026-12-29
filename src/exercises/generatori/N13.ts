import testi from '../../../content/it/numeri/N13.json';
import { intero, scegli } from '../../domain/casuale';
import { conSegno, daA, generatore, inForma, mcdInteri, num, par, ridotta, risultato, testiEsercizi } from '../aiuti';
import { frazioneLatex } from '../latex';
import { opposto, razionale, somma } from '../verifica/razionale';
import { fraz } from './N04';

const t = testiEsercizi(testi);
const pot = (base: number | string, esponente: number) => `${base}^{${esponente}}`;
const comePotenza = (base: number, esponente: number) =>
  inForma(pot(base, esponente), { tipo: 'potenza', base: String(base) });
/** Esponente non banale: con 0 e 1 la domanda "scrivi come potenza" confonde. */
const nonBanale = (esponente: number) => Math.abs(esponente) >= 2;

const INSIEMI = ['naturali', 'interi', 'razionali', 'reali'] as const;

export const GENERATORI_N13 = [
  generatore('N13-negativo', 1530, (casuale) => {
    const n = intero(casuale, 1, 3);
    const segno = casuale() < 0.3 ? -1 : 1;
    if (casuale() < 0.4) {
      const a = intero(casuale, 2, n === 1 ? 12 : n === 2 ? 9 : 5);
      const base = segno < 0 ? `(-${a})` : String(a);
      const valore = razionale(1, (segno * a) ** n);
      return {
        testo: t('calcola', { e: pot(base, -n) }),
        risposta: ridotta(valore),
        soluzione: t('negativo.sol', { passaggi: `${pot(base, -n)} = ${fraz(1, pot(base, n))} = ${frazioneLatex(valore)}` }),
      };
    }
    const b = intero(casuale, 2, 6);
    const a = scegli(casuale, daA(1, 7).filter((v) => v !== b && mcdInteri(v, b) === 1));
    const s = segno < 0 ? '-' : '';
    const e = pot(`\\left(${s}${fraz(a, b)}\\right)`, -n);
    const valore = razionale((segno * b) ** n, a ** n);
    return {
      testo: t('calcola', { e }),
      risposta: ridotta(valore),
      soluzione: t('negativo.sol', {
        passaggi: `${e} = ${pot(`\\left(${s}${a === 1 ? b : fraz(b, a)}\\right)`, n)} = ${frazioneLatex(valore)}`,
      }),
    };
  }),
  generatore(
    'N13-insiemi',
    1550,
    (casuale) => {
      const quale = intero(casuale, 0, 3);
      const n = intero(casuale, 2, 12);
      const d = intero(casuale, 2, 9);
      const irrazionale = scegli(casuale, daA(2, 99).filter((v) => !Number.isInteger(Math.sqrt(v))));
      const resto = scegli(casuale, daA(1, 40).filter((v) => v % d !== 0));
      const [e, valore] = [
        scegli(casuale, [[`\\sqrt{${n * n}}`, n], [fraz(n * d, d), n], [`(-${n})^2`, n * n]] as const),
        scegli(casuale, [[`-\\sqrt{${n * n}}`, -n], [`-${fraz(n * d, d)}`, -n], [`-${n}^2`, -n * n]] as const),
        scegli(casuale, [
          [fraz(resto, d), frazioneLatex(razionale(resto, d))],
          [`-${num(n + 0.5)}`, frazioneLatex(razionale(-2 * n - 1, 2))],
          [`${n}{,}\\overline{${d === 9 ? 8 : d}}`, frazioneLatex(razionale(n * 9 + (d === 9 ? 8 : d), 9))],
        ] as const),
        [`${casuale() < 0.5 ? '-' : ''}\\sqrt{${irrazionale}}`, ''] as const,
      ][quale]!;
      return {
        testo: t('insieme', { e }),
        risposta: { modo: 'scelta', opzioni: INSIEMI.map((nome) => t(nome)), corretta: quale },
        soluzione: t(`insieme.${INSIEMI[quale]!}`, { e, valore, n: irrazionale }),
      };
    },
    false,
  ),
  generatore('N13-proprieta', 1580, (casuale) => {
    const base = intero(casuale, 2, 10);
    const [m, n] = [-intero(casuale, 2, 8), intero(casuale, 2, 8)];
    const p = scegli(casuale, daA(-6, 6).filter((v) => v !== 0 && nonBanale(m + n - v)));
    const esponente = m + n - p;
    const e = `${pot(base, m)} \\cdot ${pot(base, n)} : ${pot(base, p)}`;
    return {
      testo: t('unaPotenza', { base, e }),
      risposta: comePotenza(base, esponente),
      soluzione: t('proprieta.sol', { passaggi: `${e} = ${base}^{${m}+${n}-${par(p)}} = ${pot(base, esponente)}` }),
    };
  }),
  generatore('N13-somma', 1640, (casuale) => {
    const [a, b] = [intero(casuale, 2, 5), intero(casuale, 2, 6)];
    const [m, n] = [intero(casuale, 1, 2), intero(casuale, 1, 2)];
    const c = conSegno(casuale, 1, 1);
    const [x, y] = [razionale(1, a ** m), razionale(1, b ** n)];
    // La differenza di due potenze uguali farebbe zero.
    const segno = c > 0 || a ** m === b ** n ? '+' : '-';
    const valore = somma(x, segno === '+' ? y : opposto(y));
    return {
      testo: t('calcola', { e: `${pot(a, -m)} ${segno} ${pot(b, -n)}` }),
      risposta: ridotta(valore),
      soluzione: t('somma.sol', {
        p1: `${pot(a, -m)} = ${frazioneLatex(x)}`,
        p2: `${pot(b, -n)} = ${frazioneLatex(y)}`,
        passaggi: `${frazioneLatex(x)} ${segno} ${frazioneLatex(y)} = ${frazioneLatex(valore)}`,
      }),
    };
  }),
  generatore('N13-basi-diverse', 1740, (casuale) => {
    const [base, e1, e2] = scegli(casuale, [[2, 2, 3], [2, 3, 4], [3, 2, 3], [2, 2, 5], [5, 2, 3], [3, 3, 2]] as const);
    const m = conSegno(casuale, 2, 4);
    const n = scegli(casuale, [-3, -2, 2, 3].filter((v) => nonBanale(e1 * m + e2 * v)));
    const esponente = e1 * m + e2 * n;
    const [u, v] = [base ** e1, base ** e2];
    const e = `${pot(u, m)} \\cdot ${pot(v, n)}`;
    return {
      testo: t('unaPotenza', { base, e }),
      risposta: comePotenza(base, esponente),
      soluzione: t('basi.sol', {
        b1: `${u} = ${pot(base, e1)}`,
        b2: `${v} = ${pot(base, e2)}`,
        passaggi: `${e} = ${pot(base, e1 * m)} \\cdot ${pot(base, e2 * n)} = ${pot(base, esponente)}`,
      }),
    };
  }),
  generatore('N13-esponente', 1840, (casuale) => {
    // (b^k)^x · b^m = b^n, con k·x + m = n.
    const [base, k] = scegli(casuale, [[2, 2], [2, 3], [3, 2], [5, 2], [3, 3], [2, 4]] as const);
    const x = conSegno(casuale, 1, 4);
    const m = scegli(casuale, daA(-7, 7).filter((v) => nonBanale(v) && nonBanale(k * x + v)));
    const n = k * x + m;
    return {
      testo: t('esponente', { e: `${base ** k}^x \\cdot ${pot(base, m)} = ${pot(base, n)}` }),
      risposta: risultato(x, { incognita: 'x' }),
      soluzione: t('esponente.sol', {
        potenza: `${base ** k} = ${pot(base, k)}`,
        unita: `${base}^{${k}x${m < 0 ? m : `+${m}`}} = ${pot(base, n)}`,
        equazione: `${k}x ${m < 0 ? `- ${-m}` : `+ ${m}`} = ${n}`,
        isolata: `${k}x = ${n - m}`, x,
      }),
    };
  }),
  generatore('N13-raccoglimento', 1940, (casuale) => {
    // (b^(n+p) ± b^(n+q)) : b^(n-r): la lettera n sparisce.
    const b = intero(casuale, 2, 5);
    const [d, q, r] = scegli(casuale, [[1, 0, 1], [1, 1, 1], [2, 0, 1], [2, 1, 1], [1, 1, 2], [2, 0, 2], [3, 0, 1], [1, 2, 1], [1, 0, 2]] as const);
    // Con 2 - 1 resterebbe un inutile "per 1".
    const segno = b ** d === 2 ? '+' : scegli(casuale, ['+', '-']);
    const k = b ** d + (segno === '+' ? 1 : -1);
    const esponente = (v: number) => (v === 0 ? `${b}^n` : `${b}^{n+${v}}`);
    const sopra = `${esponente(q + d)} ${segno} ${esponente(q)}`;
    return {
      testo: t('raccoglimento', { e: fraz(sopra, `${b}^{n-${r}}`) }),
      risposta: risultato(b ** (q + r) * k),
      soluzione: t('raccoglimento.sol', {
        fattore: esponente(q),
        sopra: `${sopra} = ${esponente(q)} \\cdot (${pot(b, d)} ${segno} 1) = ${esponente(q)} \\cdot ${k}`,
        divisione: `${esponente(q)} : ${b}^{n-${r}} = ${pot(b, q + r)}`,
        fine: `${pot(b, q + r)} \\cdot ${k} = ${b ** (q + r) * k}`,
      }),
    };
  }),
];
