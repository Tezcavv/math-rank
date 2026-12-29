import testi from '../../../content/it/numeri/N15.json';
import { intero, scegli } from '../../domain/casuale';
import { daA, generatore, inForma, testiEsercizi } from '../aiuti';

const t = testiEsercizi(testi);

export const comeRadicale = (valore: string) => inForma(valore, { tipo: 'radicale' });

/** k√r, senza scrivere i coefficienti 1 e -1. */
export const conRadice = (k: number, r: number | string, indice = '') =>
  `${k === 1 ? '' : k === -1 ? '-' : k}\\sqrt${indice}{${r}}`;

/** Scompone n in k²·r con r senza quadrati. */
export function estrai(n: number, potenza = 2): [k: number, r: number] {
  for (let k = Math.floor(n ** (1 / potenza) + 1e-9); k > 1; k--) {
    if (n % k ** potenza === 0) return [k, n / k ** potenza];
  }
  return [1, n];
}

const SENZA_QUADRATI = [2, 3, 5, 6, 7, 10];

export const GENERATORI_N15 = [
  generatore('N15-porta-fuori', 1610, (casuale) => {
    const [k, r] = [intero(casuale, 2, 12), scegli(casuale, SENZA_QUADRATI)];
    const n = k * k * r;
    const e = `\\sqrt{${n}}`;
    return {
      testo: t('semplifica', { e }),
      risposta: comeRadicale(conRadice(k, r)),
      soluzione: t('fuori.sol', { n, q: k * k, passaggi: `${e} = \\sqrt{${k * k} \\cdot ${r}} = ${conRadice(k, r)}` }),
    };
  }),
  generatore('N15-prodotto', 1700, (casuale) => {
    // √(p·s) · √(q·s) = s·√(p·q): p·q è senza quadrati, quindi il risultato è un radicale.
    const [p, q] = scegli(casuale, [[2, 3], [2, 5], [3, 5], [2, 7], [1, 2], [1, 3], [3, 7], [1, 5], [5, 7]] as const);
    const s = scegli(casuale, daA(2, 11));
    const [a, b] = casuale() < 0.5 ? [p * s, q * s] : [q * s, p * s];
    const [k, r] = estrai(a * b);
    const e = `\\sqrt{${a}} \\cdot \\sqrt{${b}}`;
    return {
      testo: t('calcola', { e }),
      risposta: comeRadicale(conRadice(k, r)),
      soluzione: t('prodotto.sol', { passaggi: `${e} = \\sqrt{${a * b}} = \\sqrt{${k * k} \\cdot ${r}} = ${conRadice(k, r)}` }),
    };
  }),
  generatore('N15-cubica', 1760, (casuale) => {
    const [k, r] = [intero(casuale, 2, 5), scegli(casuale, [2, 3, 4, 5, 6, 7, 9, 10])];
    const n = k ** 3 * r;
    const e = `\\sqrt[3]{${n}}`;
    return {
      testo: t('semplifica', { e }),
      risposta: comeRadicale(conRadice(k, r, '[3]')),
      soluzione: t('cubica.sol', {
        n, k, q: k ** 3, passaggi: `${e} = \\sqrt[3]{${k ** 3} \\cdot ${r}} = ${conRadice(k, r, '[3]')}`,
      }),
    };
  }),
  generatore('N15-somma', 1830, (casuale) => {
    const r = scegli(casuale, [2, 3, 5, 6, 7]);
    const [k, h] = [intero(casuale, 2, 7), intero(casuale, 2, 7)];
    const m = intero(casuale, 2, 4);
    const segno = m * k !== h && casuale() < 0.6 ? '-' : '+';
    const totale = segno === '+' ? m * k + h : m * k - h;
    const [n1, n2] = [k * k * r, h * h * r];
    return {
      testo: t('calcola', { e: `${conRadice(m, n1)} ${segno} \\sqrt{${n2}}` }),
      risposta: comeRadicale(conRadice(totale, r)),
      soluzione: t('somma.sol', {
        p1: `${conRadice(m, n1)} = ${m} \\cdot ${conRadice(k, r)} = ${conRadice(m * k, r)}`,
        p2: `\\sqrt{${n2}} = ${conRadice(h, r)}`,
        passaggi: `${conRadice(m * k, r)} ${segno} ${conRadice(h, r)} = ${conRadice(totale, r)}`,
      }),
    };
  }),
];
