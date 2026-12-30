import testi from '../../../content/it/dati/D27.json';
import { type Casuale, intero, scegli } from '../../domain/casuale';
import { generatore, mcmInteri, ridotta, risultato, testiEsercizi } from '../aiuti';
import { figuraLarga } from '../figure';
import { insiemi } from '../grafici';
import { razionale } from '../verifica/razionale';
import { passaggi } from './D12';

const t = testiEsercizi(testi);

export const GENERATORI_D27 = [
  generatore('D27-unione', 1530, (casuale) => {
    const { a, b, c } = percentuali(casuale);
    return {
      testo: `${t('base', { a, b })} ${t('unione', { c })}`,
      figura: disegna(a - c, c, b - c, '?'),
      risposta: { ...risultato(a + b - c), percentuale: true },
      soluzione: t('unione.sol', { a, b, c, s: a + b, valore: a + b - c }),
    };
  }),
  generatore('D27-intersezione', 1630, (casuale) => {
    const { a, b, c } = percentuali(casuale);
    return {
      testo: `${t('base', { a, b })} ${t('intersezione', { fuori: 100 - a - b + c })}`,
      risposta: { ...risultato(c), percentuale: true },
      soluzione: t('intersezione.sol', { a, b, fuori: 100 - a - b + c, u: a + b - c, s: a + b, valore: c }),
    };
  }),
  generatore('D27-multipli', 1730, (casuale) => {
    const [x, y] = scegli(casuale, [[2, 3], [2, 5], [3, 4], [3, 5], [2, 7], [4, 5], [4, 6]] as const);
    const n = 10 * intero(casuale, 2, 9) + scegli(casuale, [0, 5]);
    const m = mcmInteri(x, y);
    const quanti = (k: number) => Math.floor(n / k);
    const f = quanti(x) + quanti(y) - quanti(m);
    return {
      testo: t('multipli', { n, x, y }),
      risposta: ridotta(razionale(f, n)),
      soluzione: t('multipli.sol', { n, x, y, m, a: quanti(x), b: quanti(y), c: quanti(m), f, passaggi: passaggi(f, n) }),
    };
  }),
  generatore('D27-uno-solo', 1830, (casuale) => {
    const { a, b, c } = percentuali(casuale);
    const esatti = a + b - 2 * c;
    return {
      testo: `${t('base', { a, b })} ${t('solo', { esatti })}`,
      risposta: { ...risultato(c), percentuale: true },
      soluzione: t('solo.sol', { a, b, esatti, s: a + b, d: a + b - esatti, valore: c }),
    };
  }),
  generatore('D27-tre-insiemi', 1930, (casuale) => {
    const [soloA, soloB, soloC, ab, bc, ac, tutti, fuori] = Array.from({ length: 8 }, (_, i) => intero(casuale, i === 6 ? 1 : 2, i < 3 ? 15 : 6)) as [number, number, number, number, number, number, number, number];
    const [A, B, C] = [soloA + ab + ac + tutti, soloB + ab + bc + tutti, soloC + ac + bc + tutti];
    const [AB, BC, AC] = [ab + tutti, bc + tutti, ac + tutti];
    const u = soloA + soloB + soloC + ab + bc + ac + tutti;
    return {
      testo: t('tre', { n: u + fuori, A, B, C, AB, BC, AC, tutti }),
      risposta: risultato(fuori),
      soluzione: t('tre.sol', { n: u + fuori, A, B, C, AB, BC, AC, tutti, s: A + B + C, d: AB + BC + AC, r: A + B + C - AB - BC - AC, u, valore: fuori }),
    };
  }),
];

/** Percentuali di due eventi e della loro parte comune, compatibili tra loro. */
function percentuali(casuale: Casuale) {
  const c = intero(casuale, 2, 25);
  const [soloA, soloB] = [intero(casuale, 5, 35), intero(casuale, 5, 35)];
  return { a: soloA + c, b: soloB + c, c };
}

function disegna(a: number, c: number, b: number, fuori: string) {
  return figuraLarga(
    t('fig', { a, b, c }),
    insiemi([t('treno'), t('bici')], [`${a}%`, `${c}%`, `${b}%`, fuori]),
  );
}
