import testi from '../../../content/it/algebra/A09.json';
import { intero, scegli, type Casuale } from '../../domain/casuale';
import { conSegno, daA, generatore, par, testiEsercizi } from '../aiuti';
import { frazioneLatex, lineare, termineX } from '../latex';
import type { RispostaAttesa } from '../verifica';
import { razionale } from '../verifica/razionale';

const t = testiEsercizi(testi);

export const VERSI = ['<', '>', '\\le', '\\ge'] as const;
export type Verso = (typeof VERSI)[number];
export const INVERSO: Record<Verso, Verso> = { '<': '>', '>': '<', '\\le': '\\ge', '\\ge': '\\le' };

export const disequazione = (soluzione: string): RispostaAttesa => ({ modo: 'disequazione', soluzione, incognita: 'x' });

/** Ultimo passaggio: da ax < n alla soluzione. */
function dividi(a: number, n: number, verso: Verso): { valore: string; soluzione: string } {
  const valore = `x ${a > 0 ? verso : INVERSO[verso]} ${frazioneLatex(razionale(n, a))}`;
  return { valore, soluzione: a === 1 ? '' : `\n\n${t(a > 0 ? 'positivo.sol' : 'negativo.sol', { a, valore })}` };
}

const versoCasuale = (casuale: Casuale) => scegli(casuale, VERSI);

export const GENERATORI_A09 = [
  generatore('A09-base', 1510, (casuale) => {
    const [a, b, x] = [intero(casuale, 2, 9), conSegno(casuale, 1, 15), conSegno(casuale, 1, 9)];
    const verso = versoCasuale(casuale);
    const { valore, soluzione } = dividi(a, a * x, verso);
    return {
      testo: t('risolvi', { e: `${lineare(a, b)} ${verso} ${a * x + b}` }),
      risposta: disequazione(valore),
      soluzione: t('sposta.sol', { p1: `${termineX(a)} ${verso} ${a * x}` }) + soluzione,
    };
  }),
  generatore('A09-due-membri', 1620, (casuale) => {
    const a = conSegno(casuale, 1, 6);
    // Spesso il coefficiente finale è negativo: è il caso in cui si sbaglia di più.
    const d = scegli(casuale, [-6, -5, -4, -3, -2, 2, 3, 4].filter((v) => v !== a));
    const c = a - d;
    const [x, b] = [conSegno(casuale, 1, 8), conSegno(casuale, 1, 12)];
    const verso = versoCasuale(casuale);
    const { valore, soluzione } = dividi(d, d * x, verso);
    return {
      testo: t('risolvi', { e: `${lineare(a, b)} ${verso} ${lineare(c, d * x + b)}` }),
      risposta: disequazione(valore),
      soluzione: t('raccogli.sol', { p1: `${termineX(d)} ${verso} ${d * x}` }) + soluzione,
    };
  }),
  generatore('A09-parentesi', 1700, (casuale) => {
    // a(x + b) < cx + d, con soluzione anche frazionaria.
    const [a, b] = [intero(casuale, 2, 6), conSegno(casuale, 1, 6)];
    const c = scegli(casuale, daA(-4, 9).filter((v) => v !== 0 && Math.abs(v - a) >= 2));
    const d = conSegno(casuale, 1, 15);
    const verso = versoCasuale(casuale);
    const { valore, soluzione } = dividi(a - c, d - a * b, verso);
    const aperta = `${lineare(a, a * b)} ${verso} ${lineare(c, d)}`;
    return {
      testo: t('risolvi', { e: `${a}(${lineare(1, b)}) ${verso} ${lineare(c, d)}` }),
      risposta: disequazione(valore),
      soluzione: `${t('parentesi.sol', { p1: aperta })}\n\n${t('raccogli.sol', { p1: `${termineX(a - c)} ${verso} ${d - a * b}` })}${soluzione}`,
    };
  }),
  generatore('A09-doppia', 1780, (casuale) => {
    const [a, b] = [intero(casuale, 2, 5), conSegno(casuale, 1, 9)];
    const x1 = intero(casuale, -8, 5);
    const x2 = x1 + intero(casuale, 2, 8);
    const [v1, v2] = [scegli(casuale, ['<', '\\le']), scegli(casuale, ['<', '\\le'])];
    const valore = `${x1} ${v1} x ${v2} ${x2}`;
    return {
      testo: t('doppia', { e: `${a * x1 + b} ${v1} ${lineare(a, b)} ${v2} ${a * x2 + b}` }),
      risposta: disequazione(valore),
      soluzione: t('doppia.sol', { a, b: par(b), p1: `${a * x1} ${v1} ${termineX(a)} ${v2} ${a * x2}`, valore }),
    };
  }),
];
