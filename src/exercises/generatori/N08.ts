import testi from '../../../content/it/numeri/N08.json';
import { intero, scegli } from '../../domain/casuale';
import { daA, generatore, mcdInteri, num, pulito, risultato, testiEsercizi } from '../aiuti';

const t = testiEsercizi(testi);

export const GENERATORI_N08 = [
  generatore('N08-proporzione', 1120, (casuale) => {
    // a : b = c : d, con a = k·m, b = k·n, c = h·m, d = h·n.
    const [m, n] = scegli(casuale, [[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [5, 6], [3, 2], [5, 2], [4, 3], [7, 3], [5, 4]] as const);
    const k = intero(casuale, 1, 6);
    const h = scegli(casuale, daA(2, 9).filter((valore) => valore !== k));
    const [a, b, c, d] = [k * m, k * n, h * m, h * n];
    const posto = intero(casuale, 0, 3);
    const termini = [a, b, c, d].map((valore, i) => (i === posto ? 'x' : String(valore)));
    const valore = [a, b, c, d][posto]!;
    const estremo = posto === 0 || posto === 3;
    const [p, q] = estremo ? [b, c] : [a, d];
    const altro = [d, c, b, a][posto]!;
    return {
      testo: t('proporzione', { e: `${termini[0]} : ${termini[1]} = ${termini[2]} : ${termini[3]}` }),
      risposta: risultato(valore, { incognita: 'x' }),
      soluzione: t(estremo ? 'estremo.sol' : 'medio.sol', { conto: `\\frac{${p} \\cdot ${q}}{${altro}}`, valore }),
    };
  }),
  generatore('N08-diretta', 1170, (casuale) => {
    const a = intero(casuale, 3, 8);
    const c = scegli(casuale, daA(2, 15).filter((valore) => valore % a !== 0));
    const ricetta = casuale() < 0.5;
    const unita = ricetta ? scegli(casuale, [40, 50, 60, 70, 75, 80, 90]) : intero(casuale, 11, 22);
    const b = unita * a;
    return {
      testo: t(ricetta ? 'ricetta' : 'auto', { a, b, c }),
      risposta: risultato(unita * c),
      soluzione: t('diretta.sol', { a, b, c, unita, valore: unita * c }),
    };
  }),
  generatore('N08-scala', 1230, (casuale) => {
    const s = scegli(casuale, [25000, 50000, 100000, 200000, 250000, 500000]);
    const cm = intero(casuale, 3, 19) / scegli(casuale, [1, 2]);
    const valore = pulito((cm * s) / 100000);
    return {
      testo: t('scala', { s: num(s), cm: num(cm) }),
      risposta: risultato(valore),
      soluzione: t('scala.sol', { s: num(s), cm: num(cm), tot: num(cm * s), valore: num(valore) }),
    };
  }),
  generatore('N08-inversa', 1280, (casuale) => {
    const prodotto = scegli(casuale, [24, 36, 48, 60, 72, 90, 120]);
    const divisori = daA(2, 15).filter((n) => prodotto % n === 0);
    const a = scegli(casuale, divisori);
    const c = scegli(casuale, divisori.filter((n) => n !== a));
    const [b, valore] = [prodotto / a, prodotto / c];
    return {
      testo: t(scegli(casuale, ['operai', 'rubinetti'] as const), { a, b, c }),
      risposta: risultato(valore),
      soluzione: t('inversa.sol', { a, b, c, prodotto, valore }),
    };
  }),
  generatore('N08-ripartizione', 1350, (casuale) => {
    const p = intero(casuale, 2, 9);
    const q = scegli(casuale, daA(2, 9).filter((valore) => valore !== p && mcdInteri(valore, p) === 1));
    const u = intero(casuale, 5, 40);
    const m = Math.max(p, q);
    const n = p + q;
    return {
      testo: t('premio', { tot: n * u, p, q }),
      risposta: risultato(m * u),
      soluzione: t('premio.sol', { tot: n * u, p, q, n, u, m, valore: m * u }),
    };
  }),
  generatore('N08-composta', 1450, (casuale) => {
    const [a, b, u] = [intero(casuale, 2, 6), intero(casuale, 2, 8), intero(casuale, 3, 15)];
    const c = scegli(casuale, daA(3, 9).filter((valore) => valore !== a));
    const d = scegli(casuale, daA(3, 12).filter((valore) => valore !== b));
    const q = a * b * u;
    return {
      testo: t(scegli(casuale, ['macchine', 'sarti'] as const), { a, b, q, c, d }),
      risposta: risultato(u * c * d),
      soluzione: t('composta.sol', { a, b, q, c, d, turni: a * b, u, nuovi: c * d, valore: u * c * d }),
    };
  }),
];
