import testi from '../../../content/it/numeri/N16.json';
import { intero, scegli } from '../../domain/casuale';
import { daA, generatore, mcdInteri, ridotta, risultato, testiEsercizi } from '../aiuti';
import { frazioneLatex } from '../latex';
import { razionale } from '../verifica/razionale';
import { fraz } from './N04';
import { comeRadicale, conRadice } from './N15';

const t = testiEsercizi(testi);
const RADICANDI = [2, 3, 5, 6, 7, 10, 11];

/** (n·√r)/d ridotto, scritto con un'unica frazione. */
function radicaleSu(n: number, r: number, d: number): string {
  const m = mcdInteri(n, d);
  return d === m ? conRadice(n / m, r) : fraz(conRadice(n / m, r), d / m);
}

export const GENERATORI_N16 = [
  generatore('N16-differenza', 1630, (casuale) => {
    const [r, b] = [scegli(casuale, RADICANDI), intero(casuale, 1, 6)];
    const k = intero(casuale, 1, 4);
    const radicale = conRadice(k, r);
    const e = `(${radicale} + ${b})(${radicale} - ${b})`;
    const valore = k * k * r - b * b;
    return {
      testo: t('calcola', { e }),
      risposta: risultato(valore),
      soluzione: t('differenza.sol', { passaggi: `${e} = (${radicale})^2 - ${b}^2 = ${k * k * r} - ${b * b} = ${valore}` }),
    };
  }),
  generatore('N16-quadrato', 1670, (casuale) => {
    const [r, a] = [scegli(casuale, RADICANDI), intero(casuale, 1, 7)];
    const segno = scegli(casuale, ['+', '-']);
    const e = `(${a} ${segno} \\sqrt{${r}})^2`;
    const valore = `${a * a + r} ${segno} ${conRadice(2 * a, r)}`;
    return {
      testo: t('calcola', { e }),
      risposta: comeRadicale(valore),
      soluzione: t('quadrato.sol', { passaggi: `${e} = ${a}^2 ${segno} 2 \\cdot ${a} \\cdot \\sqrt{${r}} + (\\sqrt{${r}})^2 = ${valore}` }),
    };
  }),
  generatore('N16-esponente', 1730, (casuale) => {
    const indice = intero(casuale, 2, 4);
    const base = intero(casuale, 2, indice === 2 ? 9 : indice === 3 ? 5 : 3);
    const p = scegli(casuale, daA(1, 5).filter((n) => mcdInteri(n, indice) === 1 && base ** n <= 250));
    const n = base ** indice;
    const radice = `(\\sqrt${indice === 2 ? '' : `[${indice}]`}{${n}})^{${p}}`;
    const negativo = casuale() < 0.5;
    const e = `${n}^{${negativo ? '-' : ''}${fraz(p, indice)}}`;
    const valore = negativo ? razionale(1, base ** p) : razionale(base ** p);
    const calcolo = `${base}^{${p}}`;
    return {
      testo: t('esponente', { e }),
      risposta: ridotta(valore),
      soluzione: t(negativo ? 'esponenteNegativo.sol' : 'esponente.sol', {
        passaggi: negativo
          ? `${e} = ${fraz(1, radice)} = ${fraz(1, calcolo)} = ${frazioneLatex(valore)}`
          : `${e} = ${radice} = ${calcolo} = ${frazioneLatex(valore)}`,
      }),
    };
  }),
  generatore('N16-razionalizza', 1760, (casuale) => {
    const [a, k, r] = [intero(casuale, 1, 12), intero(casuale, 1, 4), scegli(casuale, RADICANDI)];
    const e = fraz(a, conRadice(k, r));
    const valore = radicaleSu(a, r, k * r);
    const intermedio = `${fraz(`${a} \\cdot \\sqrt{${r}}`, `${conRadice(k, r)} \\cdot \\sqrt{${r}}`)} = ${fraz(conRadice(a, r), k * r)}`;
    return {
      testo: t('razionalizza', { e }),
      risposta: comeRadicale(valore),
      soluzione: t('semplice.sol', { r, passaggi: intermedio.endsWith(`= ${valore}`) ? `${e} = ${intermedio}` : `${e} = ${intermedio} = ${valore}` }),
    };
  }),
  generatore('N16-razionalizza-somma', 1850, (casuale) => {
    // c·(r - b²) / (√r ± b) = c·(√r ∓ b): il denominatore si semplifica sempre.
    const [r, b] = scegli(casuale, [[3, 1], [5, 1], [5, 2], [6, 1], [6, 2], [7, 1], [7, 2], [11, 3], [10, 2], [10, 3], [13, 3], [2, 1]] as const);
    const c = intero(casuale, 1, 5);
    const segno = scegli(casuale, ['+', '-']);
    const altro = segno === '+' ? '-' : '+';
    const d = r - b * b;
    const e = fraz(c * d, `\\sqrt{${r}} ${segno} ${b}`);
    const coniugato = `\\sqrt{${r}} ${altro} ${b}`;
    const valore = `${conRadice(c, r)} ${altro} ${c * b}`;
    return {
      testo: t('razionalizza', { e }),
      risposta: comeRadicale(valore),
      soluzione: t('somma.sol', {
        coniugato,
        passaggi: `${e} = ${fraz(c * d === 1 ? coniugato : `${c * d}(${coniugato})`, `${r} - ${b * b}`)} = ${c === 1 ? coniugato : `${c}(${coniugato}) = ${valore}`}`,
      }),
    };
  }),
  generatore('N16-due-frazioni', 1940, (casuale) => {
    // cd/(√r - b) + ed/(√r + b), con d = r - b²: ogni frazione si semplifica.
    const [r, b] = scegli(casuale, [[3, 1], [5, 1], [5, 2], [6, 1], [6, 2], [7, 1], [7, 2], [11, 3], [10, 2], [10, 3], [2, 1]] as const);
    const c = intero(casuale, 1, 5);
    const g = scegli(casuale, daA(1, 5).filter((v) => v !== c));
    const d = r - b * b;
    const [meno, piu] = [`\\sqrt{${r}} - ${b}`, `\\sqrt{${r}} + ${b}`];
    const per = (n: number, somma: string) => (n === 1 ? somma : `${n}(${somma})`);
    const [f1, f2] = [fraz(c * d, meno), fraz(g * d, piu)];
    const valore = `${conRadice(c + g, r)} ${c > g ? '+' : '-'} ${Math.abs(c - g) * b}`;
    return {
      testo: t('calcola', { e: `${f1} + ${f2}` }),
      risposta: comeRadicale(valore),
      soluzione: t('dueFrazioni.sol', {
        p1: `${f1} = ${fraz(per(c * d, piu), `${r} - ${b * b}`)} = ${per(c, piu)}`,
        p2: `${f2} = ${fraz(per(g * d, meno), `${r} - ${b * b}`)} = ${per(g, meno)}`,
        passaggi: `${per(c, piu)} + ${per(g, meno)} = ${valore}`,
      }),
    };
  }),
];
