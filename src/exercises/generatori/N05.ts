import testi from '../../../content/it/numeri/N05.json';
import { scegli } from '../../domain/casuale';
import { generatore, mcmInteri, ridotta, testiEsercizi } from '../aiuti';
import { frazioneLatex } from '../latex';
import { prodotto, razionale, type Razionale } from '../verifica/razionale';
import { fraz, propria } from './N04';

const t = testiEsercizi(testi);

/** Aggiunge "= risultato ridotto" solo se è scritto diversamente dall'ultimo passaggio. */
export function finoA(passaggio: string, valore: Razionale): string {
  const fine = frazioneLatex(valore);
  return passaggio.endsWith(`= ${fine}`) ? passaggio : `${passaggio} = ${fine}`;
}

export const GENERATORI_N05 = [
  generatore('N05-somma', 1030, (casuale) => {
    const [[a, b], [c, d]] = [propria(casuale, 10), propria(casuale, 10)];
    const m = mcmInteri(b, d);
    const [u, v] = [(a * m) / b, (c * m) / d];
    // La differenza si fa solo se il risultato è positivo.
    const segno = u > v && casuale() < 0.5 ? '-' : '+';
    const numeratore = segno === '+' ? u + v : u - v;
    const valore = razionale(numeratore, m);
    const e = `${fraz(a, b)} ${segno} ${fraz(c, d)}`;
    return {
      testo: t('calcola', { e }),
      risposta: ridotta(valore),
      soluzione: t('somma.sol', { m, passaggi: finoA(`${e} = ${fraz(`${u} ${segno} ${v}`, m)} = ${fraz(numeratore, m)}`, valore) }),
    };
  }),
  generatore('N05-prodotto', 1090, (casuale) => {
    const [[a, b], [c, d]] = [propria(casuale, 12, 3), propria(casuale, 12, 3)];
    const diviso = casuale() < 0.5;
    const [p, q] = diviso ? [d, c] : [c, d];
    const valore = razionale(a * p, b * q);
    const e = `${fraz(a, b)} ${diviso ? ':' : '\\cdot'} ${fraz(c, d)}`;
    const conto = `${diviso ? `${fraz(a, b)} \\cdot ${fraz(p, q)} = ` : ''}${fraz(a * p, b * q)}`;
    return {
      testo: t('calcola', { e }),
      risposta: ridotta(valore),
      soluzione: t(diviso ? 'quoziente.sol' : 'prodotto.sol', { passaggi: finoA(`${e} = ${conto}`, valore) }),
    };
  }),
  generatore('N05-espressione', 1200, (casuale) => {
    const [[a, b], [c, d], [e, f]] = [propria(casuale, 6), propria(casuale, 6), propria(casuale, 9, 3)];
    const m = mcmInteri(b, d);
    const somma = razionale((a * m) / b + (c * m) / d, m);
    const valore = prodotto(somma, razionale(e, f));
    const parentesi = `${fraz(a, b)} + ${fraz(c, d)}`;
    const uniti = fraz(`${(a * m) / b} + ${(c * m) / d}`, m);
    return {
      testo: t('calcola', { e: `\\left(${parentesi}\\right) \\cdot ${fraz(e, f)}` }),
      risposta: ridotta(valore),
      soluzione: t('espressione.sol', {
        parentesi: `${parentesi} = ${uniti} = ${frazioneLatex(somma)}`,
        fine: `${frazioneLatex(somma)} \\cdot ${fraz(e, f)} = ${frazioneLatex(valore)}`,
      }),
    };
  }),
  generatore('N05-problema', 1290, (casuale) => {
    const [[a, b], [c, d]] = [propria(casuale, 7), propria(casuale, 6)];
    const [r, s] = [fraz(b - a, b), fraz(d - c, d)];
    const valore = razionale((b - a) * (d - c), b * d);
    return {
      testo: t(scegli(casuale, ['libro', 'serbatoio'] as const), { f: fraz(a, b), g: fraz(c, d) }),
      risposta: ridotta(valore),
      soluzione: t('problema.sol', {
        resto1: `1 - ${fraz(a, b)} = ${r}`,
        resto2: `1 - ${fraz(c, d)} = ${s}`,
        fine: finoA(`${r} \\cdot ${s} = ${fraz((b - a) * (d - c), b * d)}`, valore),
      }),
    };
  }),
];
