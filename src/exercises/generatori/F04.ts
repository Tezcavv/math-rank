import testi from '../../../content/it/funzioni/F04.json';
import { intero, scegli } from '../../domain/casuale';
import { conSegno, generatore, par, risultato, testiEsercizi } from '../aiuti';
import { coordinate, figuraLarga, piano, puntoCon } from '../figure';
import { curva } from '../grafici';
import { lineare, noto, sommaLatex } from '../latex';

const t = testiEsercizi(testi);

export const GENERATORI_F04 = [
  generatore('F04-calcola-y-positiva', 930, (casuale) => {
    const [a, b, x] = [intero(casuale, 2, 9), intero(casuale, 0, 9), intero(casuale, 2, 9)];
    return {
      testo: t('calcola', { f: lineare(a, b), x }),
      risposta: risultato(a * x + b),
      soluzione: t('positiva.sol', { x, conto: sommaLatex(`${a} \\cdot ${x}`, noto(b)), y: a * x + b }),
    };
  }),
  generatore('F04-calcola-y', 1040, (casuale) => {
    const [a, b, x] = [conSegno(casuale, 2, 6), conSegno(casuale, 1, 9), conSegno(casuale, 1, 6)];
    const quadrato = casuale() < 0.4;
    const y = quadrato ? x * x + b : a * x + b;
    const conto = quadrato ? `${par(x)}^2` : `${a} \\cdot ${par(x)}`;
    return {
      testo: t('calcola', { f: quadrato ? sommaLatex('x^2', String(b)) : lineare(a, b), x }),
      risposta: risultato(y),
      soluzione: t('calcola.sol', { x, conto: `${sommaLatex(conto, String(b))} = ${sommaLatex(String(y - b), String(b))}`, y }),
    };
  }),
  generatore('F04-trova-x', 1130, (casuale) => {
    const [a, b, x] = [conSegno(casuale, 2, 6), conSegno(casuale, 1, 9), conSegno(casuale, 1, 7)];
    const y = a * x + b;
    return {
      testo: t('trovaX', { f: lineare(a, b), y }),
      risposta: risultato(x, { incognita: 'x' }),
      soluzione: t('trovaX.sol', { f: lineare(a, b), y, ax: lineare(a, 0), d: y - b, x }),
    };
  }),
  generatore('F04-dove-taglia-gli-assi', 1230, (casuale) => {
    const [a, x] = [conSegno(casuale, 2, 8), conSegno(casuale, 1, 9)];
    const b = -a * x;
    const verticale = casuale() < 0.4;
    return {
      testo: t(verticale ? 'asseY' : 'asseX', { f: lineare(a, b) }),
      risposta: risultato(verticale ? b : x, { incognita: verticale ? 'y' : 'x' }),
      soluzione: t(verticale ? 'asseY.sol' : 'asseX.sol', { f: lineare(a, b), a, b, ax: lineare(a, 0), meno: -b, x }),
    };
  }),
  generatore('F04-leggi-la-formula', 1330, (casuale) => {
    const [m, q] = [conSegno(casuale, 1, 3), conSegno(casuale, 1, 4)];
    const formula = lineare(m, q);
    return {
      testo: t(scegli(casuale, ['leggi', 'leggiBis'] as const), { p: coordinate([0, q]), r: coordinate([1, m + q]) }),
      figura: figuraLarga(t('leggi.fig', { p: coordinate([0, q]), r: coordinate([1, m + q]) }), piano(-8, 8), curva((x) => m * x + q, -8, 8), puntoCon('', [0, q]), puntoCon('', [1, m + q])),
      risposta: { modo: 'equivalente', valore: formula },
      soluzione: t('leggi.sol', { q, y1: m + q, conto: `${m + q} - ${par(q)} = ${m}`, m: lineare(m, 0), formula }),
    };
  }),
  generatore('F04-due-punti', 1430, (casuale) => {
    const [m, q, x1, dx] = [conSegno(casuale, 1, 5), conSegno(casuale, 1, 9), conSegno(casuale, 1, 4), intero(casuale, 2, 5)];
    const [y1, x2] = [m * x1 + q, x1 + dx];
    const y2 = m * x2 + q;
    const formula = lineare(m, q);
    return {
      testo: t('duePunti', { p: coordinate([x1, y1]), r: coordinate([x2, y2]) }),
      risposta: { modo: 'equivalente', valore: formula },
      soluzione: t('duePunti.sol', { cx: `${x2} - ${par(x1)} = ${dx}`, cy: `${y2} - ${par(y1)} = ${y2 - y1}`, dy: y2 - y1, dx, m, x1, y1, cq: `${y1} - ${par(m)} \\cdot ${par(x1)} = ${q}`, formula }),
    };
  }),
];
