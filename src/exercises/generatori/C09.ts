import testi from '../../../content/it/algebra/C09.json';
import { intero } from '../../domain/casuale';
import { generatore, risultato, testiEsercizi } from '../aiuti';

const t = testiEsercizi(testi);

export const GENERATORI_C09 = [
  generatore('C09-moltiplico', 820, (casuale) => {
    const [n, a, b] = [intero(casuale, 4, 25), intero(casuale, 2, 9), intero(casuale, 2, 30)];
    const piu = casuale() < 0.5 || n * a <= b;
    const esce = piu ? n * a + b : n * a - b;
    return {
      testo: t(piu ? 'moltiplicoPiu' : 'moltiplicoMeno', { a, b, esce }),
      risposta: risultato(n),
      soluzione: t('moltiplico.sol', { p1: `${esce} ${piu ? '-' : '+'} ${b} = ${n * a}`, p2: `${n * a} : ${a} = ${n}` }),
    };
  }),
  generatore('C09-divido', 850, (casuale) => {
    const [q, a, b] = [intero(casuale, 3, 15), intero(casuale, 2, 9), intero(casuale, 2, 20)];
    return {
      testo: t('divido', { a, b, esce: q + b }),
      risposta: risultato(q * a),
      soluzione: t('divido.sol', { p1: `${q + b} - ${b} = ${q}`, p2: `${q} \\cdot ${a} = ${q * a}` }),
    };
  }),
  generatore('C09-tre-passi', 890, (casuale) => {
    const [n, a, b, c] = [intero(casuale, 2, 20), intero(casuale, 2, 12), intero(casuale, 2, 6), intero(casuale, 2, 7)];
    const [s, p] = [n + a, (n + a) * b];
    return {
      testo: t('tre', { a, b, c, esce: p - c }),
      risposta: risultato(n),
      soluzione: t('tre.sol', { p1: `${p - c} + ${c} = ${p}`, p2: `${p} : ${b} = ${s}`, p3: `${s} - ${a} = ${n}` }),
    };
  }),
  generatore('C09-numero-e-multiplo', 945, (casuale) => {
    const [n, k, b] = [intero(casuale, 4, 30), intero(casuale, 2, 5), intero(casuale, 0, 12)];
    const nome = t(`volte.${k}` as 'volte.2');
    const tot = (k + 1) * n;
    if (b === 0) return { testo: t('multiplo', { nome, tot }), risposta: risultato(n), soluzione: t('multiplo.sol', { k, parti: k + 1, tot, valore: n }) };
    return {
      testo: t('multiploPiu', { nome, b, tot: tot + b }),
      risposta: risultato(n),
      soluzione: t('multiploPiu.sol', { k, parti: k + 1, b, esce: tot + b, tot, valore: n }),
    };
  }),
];
