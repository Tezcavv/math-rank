import testi from '../../../content/it/algebra/A09.json';
import { intero, scegli, type Casuale } from '../../domain/casuale';
import { conSegno, daA, generatore, mcmInteri, par, poli, risultato, testiEsercizi } from '../aiuti';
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
  generatore('A09-base', 1550, (casuale) => {
    const [a, b, x] = [intero(casuale, 2, 9), conSegno(casuale, 1, 15), conSegno(casuale, 1, 9)];
    const verso = versoCasuale(casuale);
    const { valore, soluzione } = dividi(a, a * x, verso);
    return {
      testo: t('risolvi', { e: `${lineare(a, b)} ${verso} ${a * x + b}` }),
      risposta: disequazione(valore),
      soluzione: t('sposta.sol', { p1: `${termineX(a)} ${verso} ${a * x}` }) + soluzione,
    };
  }),
  generatore('A09-due-membri', 1640, (casuale) => {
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
  generatore('A09-parentesi', 1730, (casuale) => {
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
  generatore('A09-doppia', 1760, (casuale) => {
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
  generatore('A09-frazioni', 1840, (casuale) => {
    // (x + a)/m - (x + b)/n < c, con le due frazioni intere per il valore di confine.
    const [m, n] = scegli(casuale, [[2, 3], [3, 2], [2, 5], [5, 2], [3, 4], [4, 3], [3, 5], [5, 3], [4, 6]] as const);
    const mcm = mcmInteri(m, n);
    const [f, g] = [mcm / m, mcm / n];
    const x = conSegno(casuale, 1, 9);
    const termineNoto = (denominatore: number) =>
      scegli(casuale, [-3, -2, -1, 1, 2, 3].map((v) => denominatore * v - x).filter((v) => v !== 0));
    const [a, b] = [termineNoto(m), termineNoto(n)];
    const c = (x + a) / m - (x + b) / n;
    const verso = versoCasuale(casuale);
    const { valore, soluzione } = dividi(f - g, (f - g) * x, verso);
    return {
      testo: t('risolvi', { e: `\\frac{${lineare(1, a)}}{${m}} - \\frac{${lineare(1, b)}}{${n}} ${verso} ${c}` }),
      risposta: disequazione(valore),
      soluzione:
        t('frazioni.sol', {
          mcm,
          p1: `${f}(${lineare(1, a)}) - ${g}(${lineare(1, b)}) ${verso} ${mcm * c}`,
          p2: `${poli([f, 'x'], [f * a, ''], [-g, 'x'], [-g * b, ''])} ${verso} ${mcm * c}`,
          p3: `${termineX(f - g)} ${verso} ${(f - g) * x}`,
        }) + soluzione,
    };
  }),
  generatore('A09-tariffe', 1940, (casuale) => {
    // F1 + p1·n < F2 + p2·n
    const [p1, d] = [intero(casuale, 3, 8), intero(casuale, 2, 5)];
    const p2 = p1 + d;
    const differenza = d * intero(casuale, 4, 15) + intero(casuale, 0, d - 1);
    const fisso2 = 5 * intero(casuale, 1, 6);
    const fisso1 = fisso2 + differenza;
    const valore = Math.floor(differenza / d) + 1;
    return {
      testo: t('tariffe', { fisso1, p1, fisso2, p2 }),
      risposta: risultato(valore),
      soluzione: t('tariffe.sol', { fisso1, p1, fisso2, p2, d, differenza, q: frazioneLatex(razionale(differenza, d)), conto: `${fisso1} - ${fisso2} = ${differenza}`, valore }),
    };
  }),
];
