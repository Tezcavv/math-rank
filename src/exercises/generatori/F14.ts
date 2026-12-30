import testi from '../../../content/it/funzioni/F14.json';
import { intero, scegli } from '../../domain/casuale';
import { conSegno, generatore, par, poli, ridotta, risultato, testiEsercizi } from '../aiuti';
import { frazioneLatex, lineare, noto, sommaLatex } from '../latex';
import { razionale } from '../verifica/razionale';
import { disequazione } from './A09';
import { soluzioniDi } from './A12';

const t = testiEsercizi(testi);

export const GENERATORI_F14 = [
  generatore('F14-valore-assoluto', 1530, (casuale) => {
    const [a, b, c, x] = [conSegno(casuale, 2, 5), conSegno(casuale, 1, 9), conSegno(casuale, 1, 9), conSegno(casuale, 1, 5)];
    const dentro = a * x + b;
    return {
      testo: t('assoluto', { f: sommaLatex(`|${lineare(a, b)}|`, String(c)), x }),
      risposta: risultato(Math.abs(dentro) + c),
      soluzione: t('assoluto.sol', { x, dentro: `${sommaLatex(`${a} \\cdot ${par(x)}`, String(b))} = ${dentro}`, n: dentro, m: Math.abs(dentro), fine: `${sommaLatex(String(Math.abs(dentro)), String(c))} = ${Math.abs(dentro) + c}` }),
    };
  }),
  generatore('F14-equazione-assoluta', 1640, (casuale) => {
    const [a, b] = [conSegno(casuale, 1, 9), intero(casuale, 1, 9)];
    const c = intero(casuale, 0, 5);
    return {
      testo: t('equazione', { e: `${sommaLatex(`|${lineare(1, -a)}|`, noto(c))} = ${b + c}` }),
      risposta: soluzioniDi(String(a + b), String(a - b)),
      soluzione: t(c ? 'equazioneDue.sol' : 'equazione.sol', { isola: `|${lineare(1, -a)}| = ${b}`, a, b, centro: a, x1: a + b, x2: a - b }),
    };
  }),
  generatore('F14-reciproca', 1730, (casuale) => {
    const [x1, y1, x2] = [conSegno(casuale, 2, 9), conSegno(casuale, 2, 9), conSegno(casuale, 10, 20)];
    const k = x1 * y1;
    return {
      testo: t('reciproca', { x1, y1, x2 }),
      risposta: ridotta(razionale(k, x2)),
      soluzione: t('reciproca.sol', { conto: `${x1} \\cdot ${par(y1)} = ${k}`, fine: `${k} : ${par(x2)} = ${frazioneLatex(razionale(k, x2))}` }),
    };
  }),
  generatore('F14-confronto', 1830, (casuale) => {
    const k = intero(casuale, 1, 9);
    const c = scegli(casuale, [1, 2, 3, 4]);
    const [sinistra, destra] = [poli([c, 'x^2']), poli([c * k, 'x'])];
    const minore = casuale() < 0.5;
    return {
      testo: t(minore ? 'sotto' : 'sopra', { f: sinistra, g: destra }),
      risposta: disequazione(minore ? `0 < x < ${k}` : `x < 0 \\lor x > ${k}`),
      soluzione: t(minore ? 'sotto.sol' : 'sopra.sol', { f: sinistra, g: destra, k, valore: minore ? `0 < x < ${k}` : `x < 0 \\lor x > ${k}` }),
    };
  }),
  generatore('F14-disequazione-assoluta', 1930, (casuale) => {
    const [a, b, c] = [intero(casuale, 2, 5), conSegno(casuale, 1, 9), intero(casuale, 1, 12)];
    const interna = casuale() < 0.5;
    const [min, max] = [frazioneLatex(razionale(-c - b, a)), frazioneLatex(razionale(c - b, a))];
    return {
      testo: t('risolvi', { e: `|${lineare(a, b)}| ${interna ? '<' : '>'} ${c}` }),
      risposta: disequazione(interna ? `${min} < x < ${max}` : `x < ${min} \\lor x > ${max}`),
      soluzione: interna
        ? t('interna.sol', { c, doppia: `-${c} < ${lineare(a, b)} < ${c}`, tolto: `${-c - b} < ${lineare(a, 0)} < ${c - b}`, valore: `${min} < x < ${max}` })
        : t('esterna.sol', { c, doppia: `${lineare(a, b)} < -${c} \\lor ${lineare(a, b)} > ${c}`, tolto: `${lineare(a, 0)} < ${-c - b} \\lor ${lineare(a, 0)} > ${c - b}`, valore: `x < ${min} \\lor x > ${max}` }),
    };
  }),
];
