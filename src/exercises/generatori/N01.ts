import testi from '../../../content/it/numeri/N01.json';
import { intero, scegli } from '../../domain/casuale';
import { generatore, risultato, testiEsercizi } from '../aiuti';

const t = testiEsercizi(testi);

/* Ordine delle operazioni. Solo numeri naturali: i negativi arrivano con N10. */

export const GENERATORI_N01 = [
  generatore('N01-precedenze', 1030, (casuale) => {
    const [b, c] = [intero(casuale, 2, 9), intero(casuale, 2, 9)];
    const a = intero(casuale, 1, 30);
    const d = intero(casuale, 2, 9);
    const [e, passaggi, valore] = scegli(casuale, [
      [`${a} + ${b} \\cdot ${c}`, `${a} + ${b * c}`, a + b * c],
      [`${a + b * c} - ${b} \\cdot ${c}`, `${a + b * c} - ${b * c}`, a],
      [`${a + b} - ${b * c} : ${c}`, `${a + b} - ${b}`, a],
      [`${b} \\cdot ${c} + ${d} \\cdot ${a}`, `${b * c} + ${d * a}`, b * c + d * a],
    ] as const);
    return {
      testo: t('calcola', { e }),
      risposta: risultato(valore),
      soluzione: t('precedenze.sol', { passaggi: `${e} = ${passaggi} = ${valore}` }),
    };
  }),

  generatore('N01-problema', 1080, (casuale) => {
    const [a, b] = [intero(casuale, 2, 6), intero(casuale, 2, 6)];
    const [p, q] = [intero(casuale, 2, 6), intero(casuale, 2, 6)];
    const spesa = a * p + b * q;
    const quaderni = casuale() < 0.5;
    const banconota = quaderni ? (spesa < 50 ? 50 : 100) : spesa + intero(casuale, 5, 60);
    const e = `${banconota} - (${a} \\cdot ${p} + ${b} \\cdot ${q})`;
    const passaggi = `${e} = ${banconota} - ${spesa} = ${banconota - spesa}`;
    return {
      testo: t(quaderni ? 'quaderni' : 'scatole', { a, b, p, q, banconota }),
      risposta: risultato(banconota - spesa),
      soluzione: t('problema.sol', { passaggi }),
    };
  }),

  generatore('N01-parentesi', 1150, (casuale) => {
    const [a, b] = [intero(casuale, 2, 12), intero(casuale, 2, 12)];
    const c = intero(casuale, 2, 9);
    const d = intero(casuale, 1, 15);
    const [e, passaggi, valore] = scegli(casuale, [
      [`(${a} + ${b}) \\cdot ${c} - ${d}`, `${a + b} \\cdot ${c} - ${d} = ${(a + b) * c} - ${d}`, (a + b) * c - d],
      [`${c} \\cdot (${a + b} - ${b}) + ${d}`, `${c} \\cdot ${a} + ${d} = ${c * a} + ${d}`, c * a + d],
      [`(${a * c + b} - ${b}) : ${c} + ${d}`, `${a * c} : ${c} + ${d} = ${a} + ${d}`, a + d],
      [`${a * c + d} - (${a} + ${b}) + ${b}`, `${a * c + d} - ${a + b} + ${b}`, a * c + d - a],
    ].filter(([, , risposta]) => (risposta as number) > 0) as [string, string, number][]);
    return {
      testo: t('calcola', { e }),
      risposta: risultato(valore),
      soluzione: t('parentesi.sol', { passaggi: `${e} = ${passaggi} = ${valore}` }),
    };
  }),

  generatore('N01-espressione', 1250, (casuale) => {
    // [a + (b - c) · d] : e + f, costruita scegliendo prima il risultato della divisione.
    const [differenza, c, d] = [intero(casuale, 2, 7), intero(casuale, 2, 9), intero(casuale, 2, 6)];
    const divisore = intero(casuale, 2, 9);
    const quoziente = Math.floor((differenza * d) / divisore) + intero(casuale, 1, 4);
    const a = quoziente * divisore - differenza * d;
    const f = intero(casuale, 1, 20);
    const tonda = `${c + differenza} - ${c}`;
    const quadra = `${a} + ${differenza} \\cdot ${d}`;
    const valore = quoziente + f;
    return {
      testo: t('calcola', { e: `[${a} + (${tonda}) \\cdot ${d}] : ${divisore} + ${f}` }),
      risposta: risultato(valore),
      soluzione: t('espressione.sol', {
        interna: `${tonda} = ${differenza}`,
        quadra: `${quadra} = ${a} + ${differenza * d} = ${quoziente * divisore}`,
        fine: `${quoziente * divisore} : ${divisore} + ${f} = ${quoziente} + ${f} = ${valore}`,
      }),
    };
  }),
  generatore('N01-inverso', 1340, (casuale) => {
    // (x + a) · b - c = d
    const [x, a] = [intero(casuale, 2, 20), intero(casuale, 2, 15)];
    const b = intero(casuale, 2, 9);
    const c = intero(casuale, 1, Math.min(30, (x + a) * b - 1));
    const d = (x + a) * b - c;
    return {
      testo: t('inverso', { e: `(x + ${a}) \\cdot ${b} - ${c} = ${d}` }),
      risposta: risultato(x, { incognita: 'x' }),
      soluzione: t('inverso.sol', { a, b, c, d, prodotto: d + c, parentesi: x + a, x }),
    };
  }),
  generatore('N01-gita', 1440, (casuale) => {
    const [n, m] = [intero(casuale, 18, 27), intero(casuale, 2, 3)];
    const p = intero(casuale, 4, 9);
    const quota = p + intero(casuale, 6, 14);
    const contributo = 10 * intero(casuale, 4, 12);
    const [persone, spesa] = [n + m, n * quota];
    const ingressi = persone * p;
    const pullman = spesa + contributo - ingressi;
    return {
      testo: t('gita', { n, m, p, pullman, contributo }),
      risposta: risultato(quota),
      soluzione: t('gita.sol', { n, m, p, pullman, contributo, persone, ingressi, spesa, quota }),
    };
  }),
];
