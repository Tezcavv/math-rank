import testi from '../../../content/it/funzioni/F20.json';
import { intero, scegli } from '../../domain/casuale';
import { conSegno, generatore, par, risultato, testiEsercizi } from '../aiuti';
import { noto, sommaLatex } from '../latex';
import { trinomio } from './A12';

const t = testiEsercizi(testi);

export const GENERATORI_F20 = [
  generatore('F20-valore-massimo', 1640, (casuale) => {
    const [a, v, y] = [scegli(casuale, [1, -1, 2, -2, -3]), conSegno(casuale, 1, 6), intero(casuale, -9, 20)];
    const c = a * v * v + y;
    return {
      testo: t(a > 0 ? 'minimo' : 'massimo', { f: trinomio(a, -2 * a * v, c) }),
      risposta: risultato(y),
      soluzione: t(a > 0 ? 'minimo.sol' : 'massimo.sol', { conto: `-\\frac{${-2 * a * v}}{2 \\cdot ${par(a)}} = ${v}`, sostituisci: sommaLatex(`${a === 1 ? '' : a === -1 ? '-' : `${a} \\cdot `}${par(v)}^2`, `${-2 * a * v} \\cdot ${par(v)}`, noto(c)), y }),
    };
  }),
  generatore('F20-recinto', 1740, (casuale) => {
    const muro = casuale() < 0.5;
    const rete = 4 * intero(casuale, 5, 40);
    const [x, y] = muro ? [rete / 4, rete / 2] : [rete / 4, rete / 4];
    return {
      testo: t(muro ? 'muro' : 'recinto', { rete }),
      risposta: risultato(x * y),
      soluzione: t(muro ? 'muro.sol' : 'recinto.sol', { rete, meta: rete / 2, x, y, valore: x * y }),
    };
  }),
  generatore('F20-prezzo-migliore', 1840, (casuale) => {
    const [k, prezzo] = [intero(casuale, 2, 10), intero(casuale, 5, 30)];
    const n = 2 * k * prezzo;
    const incasso = casuale() < 0.5;
    return {
      testo: t(incasso ? 'incasso' : 'prezzo', { n, k }),
      risposta: risultato(incasso ? prezzo * (n - k * prezzo) : prezzo),
      soluzione: t(incasso ? 'incasso.sol' : 'prezzo.sol', { n, k, zero: 2 * prezzo, prezzo, venduti: n - k * prezzo, valore: prezzo * (n - k * prezzo) }),
    };
  }),
  generatore('F20-rettangolo-nel-triangolo', 1930, (casuale) => {
    const [b, h] = [2 * intero(casuale, 2, 15), 2 * intero(casuale, 2, 15)];
    if (casuale() < 0.5) {
      const s = 2 * intero(casuale, 3, 30);
      return { testo: t('quadrati', { s }), risposta: risultato((s * s) / 2), soluzione: t('quadrati.sol', { s, m: s / 2, q: (s * s) / 4, valore: (s * s) / 2 }) };
    }
    return {
      testo: t('triangolo', { b, h }),
      risposta: risultato((b * h) / 4),
      soluzione: t('triangolo.sol', { b, h, x: b / 2, y: h / 2, valore: (b * h) / 4 }),
    };
  }),
];
