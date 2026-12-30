import testi from '../../../content/it/funzioni/F21.json';
import { intero } from '../../domain/casuale';
import { conSegno, generatore, par, poli, risultato, testiEsercizi } from '../aiuti';
import { coordinate } from '../figure';
import { lineare, noto, sommaLatex } from '../latex';
import { disequazione } from './A09';
import { trinomio } from './A12';

const t = testiEsercizi(testi);

export const GENERATORI_F21 = [
  generatore('F21-lancio', 1950, (casuale) => {
    // h(t) = -5t² + vt: è sopra l'altezza k tra t1 e t2.
    const [t1, durata] = [intero(casuale, 1, 6), intero(casuale, 1, 8)];
    const t2 = t1 + durata;
    const [v, k] = [5 * (t1 + t2), 5 * t1 * t2];
    return {
      testo: t('lancio', { h: poli([-5, 't^2'], [v, 't']), k }),
      risposta: risultato(durata),
      soluzione: t('lancio.sol', { h: poli([-5, 't^2'], [v, 't']), k, e: poli([1, 't^2'], [-(t1 + t2), 't'], [t1 * t2, '']), t1, t2, valore: durata }),
    };
  }),
  generatore('F21-parabola-per-due-punti', 1965, (casuale) => {
    const [v, y, p] = [conSegno(casuale, 1, 4), intero(casuale, -9, 9), intero(casuale, -3, 3)];
    const [b, c, r] = [-2 * v, v * v + y, p + intero(casuale, 1, 4)];
    const f = (x: number) => x * x + b * x + c;
    const d = r - p;
    return {
      testo: t('duePunti', { p: coordinate([p, f(p)]), r: coordinate([r, f(r)]) }),
      risposta: risultato(y),
      soluzione: t('duePunti.sol', {
        p, r, senzaP: `${f(p)} - ${par(p)}^2 = ${f(p) - p * p}`, senzaR: `${f(r)} - ${par(r)}^2 = ${f(r) - r * r}`,
        conto: `${f(r) - r * r} - ${par(f(p) - p * p)} = ${b * d}`, d, b, coefficiente: `${b * d} : ${d} = ${b}`, cConto: `${f(p) - p * p} - ${par(b)} \\cdot ${par(p)} = ${c}`,
        v, vertice: `-\\frac{${b}}{2} = ${v}`, finale: `${sommaLatex(`${par(v)}^2`, `${b} \\cdot ${par(v)}`, noto(c))} = ${y}`,
      }),
    };
  }),
  generatore('F21-guadagno', 1980, (casuale) => {
    const [costo, k, meta] = [intero(casuale, 2, 10), intero(casuale, 1, 8), intero(casuale, 3, 12)];
    const fine = costo + 2 * meta;
    const n = k * fine;
    return {
      testo: t('guadagno', { costo, vendite: `${n} - ${poli([k, 'x'])}` }),
      risposta: risultato(k * meta * meta),
      soluzione: t('guadagno.sol', { costo, vendite: `${n} - ${poli([k, 'x'])}`, zero: `${n} : ${k} = ${fine}`, fine, prezzo: costo + meta, conto: `(${costo} + ${fine}) : 2 = ${costo + meta}`, unita: meta, venduti: `${n} - ${k} \\cdot ${costo + meta} = ${k * meta}`, valore: `${meta} \\cdot ${k * meta} = ${k * meta * meta}` }),
    };
  }),
  generatore('F21-dominio-di-una-differenza', 1990, (casuale) => {
    const [p, m, n] = [intero(casuale, -5, 3), conSegno(casuale, 1, 5), conSegno(casuale, 1, 9)];
    const q = p + intero(casuale, 1, 7);
    const [f, g] = [trinomio(1, m - p - q, p * q + n), lineare(m, n)];
    const sopra = casuale() < 0.5;
    const e = trinomio(1, -(p + q), p * q);
    const valore = sopra ? `x \\le ${p} \\lor x \\ge ${q}` : `${p} \\le x \\le ${q}`;
    return {
      testo: t(sopra ? 'dominio' : 'dominioMeno', { f, g }),
      risposta: disequazione(valore),
      soluzione: t(sopra ? 'dominio.sol' : 'dominioMeno.sol', { e: `${e} ${sopra ? '\\ge' : '\\le'} 0`, p, q, valore }),
    };
  }),
];
