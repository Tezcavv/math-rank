import testi from '../../../content/it/algebra/A14.json';
import { intero, scegli } from '../../domain/casuale';
import { conSegno, daA, generatore, poli, risultato, testiEsercizi } from '../aiuti';
import { lineare, termineX } from '../latex';
import { discriminante, soluzioniDi, trinomio } from './A12';
import { fraz } from './N04';

const t = testiEsercizi(testi);

export const GENERATORI_A14 = [
  generatore('A14-area', 1860, (casuale) => {
    const [h, d] = [intero(casuale, 3, 14), intero(casuale, 1, 9)];
    const b = h + d;
    return {
      testo: t('area', { s: h * b, d }),
      risposta: risultato(2 * (h + b)),
      soluzione: t('area.sol', {
        s: h * b, d, b, dx: termineX(d), x1: h, x2: -b, valore: 2 * (h + b), delta: discriminante(1, d, -h * b),
      }),
    };
  }),
  generatore('A14-numeri', 1940, (casuale) => {
    const x1 = intero(casuale, 4, 15);
    const x2 = scegli(casuale, daA(-4, x1 - 1).filter((v) => v !== 0 && v !== -x1));
    const [s, q] = [x1 + x2, x1 * x1 + x2 * x2];
    return {
      testo: t('numeri', { s, q }),
      risposta: risultato(x1),
      soluzione: t('numeri.sol', {
        s, q, x1, x2, p1: trinomio(2, -2 * s, s * s - q), p2: trinomio(1, -s, x1 * x2), delta: discriminante(1, -s, x1 * x2),
      }),
    };
  }),
  generatore('A14-fratta', 2010, (casuale) => {
    // x + p/x = s, cioè x² - sx + p = 0
    const x1 = conSegno(casuale, 1, 9);
    const x2 = scegli(casuale, daA(-9, 9).filter((v) => v !== 0 && v !== x1 && v !== -x1));
    const [s, p] = [x1 + x2, x1 * x2];
    const e = `x ${p < 0 ? '-' : '+'} ${fraz(Math.abs(p), 'x')} = ${s}`;
    return {
      testo: t('fratta', { e }),
      risposta: soluzioniDi(String(x1), String(x2)),
      soluzione: t('fratta.sol', {
        x1, x2,
        p1: `${poli([1, 'x^2'], [p, ''])} = ${termineX(s)}`,
        p2: `${trinomio(1, -s, p)} = 0`,
        p3: `(${lineare(1, -x1)})(${lineare(1, -x2)}) = 0`,
      }),
    };
  }),
  generatore('A14-lancio', 2080, (casuale) => {
    // h = -5t² + 5(t1 + t2)t + h0; a t1 e t2 l'altezza è 5·t1·t2 + h0
    const t1 = intero(casuale, 1, 4);
    const t2 = t1 + intero(casuale, 1, 6);
    const h0 = 5 * intero(casuale, 0, 6);
    const h = poli([-5, 't^2'], [5 * (t1 + t2), 't'], [h0, '']);
    const q = 5 * t1 * t2 + h0;
    return {
      testo: t('lancio', { h, q }),
      risposta: risultato(t2 - t1),
      soluzione: t('lancio.sol', {
        h, q, p1: poli([1, 't^2'], [-(t1 + t2), 't'], [t1 * t2, '']), t1, t2, valore: t2 - t1,
      }),
    };
  }),
];
