import testi from '../../../content/it/dati/D30.json';
import { type Casuale, intero } from '../../domain/casuale';
import { generatore, ridotta, risultato, testiEsercizi } from '../aiuti';
import { figuraLarga } from '../figure';
import { albero } from '../grafici';
import { frazioneLatex } from '../latex';
import { razionale } from '../verifica/razionale';
import { fraz } from './N04';

const t = testiEsercizi(testi);

export const GENERATORI_D30 = [
  generatore('D30-due-rosse', 1630, (casuale) => {
    const { a, b, n, base, figura } = estrazione(casuale);
    return {
      testo: `${base} ${t('dueRosse')}`,
      figura,
      risposta: ridotta(razionale(a * (a - 1), n * (n - 1))),
      soluzione: t('dueRosse.sol', { a, meno: a - 1, dopo: n - 1, prima: fraz(a, n), seconda: fraz(a - 1, n - 1), b, passaggi: prodotto(a, a - 1, n) }),
    };
  }),
  generatore('D30-colori-diversi', 1730, (casuale) => {
    const { a, b, n, base, figura } = estrazione(casuale);
    const uno = fraz(a * b, n * (n - 1));
    return {
      testo: `${base} ${t('diverse')}`,
      figura,
      risposta: ridotta(razionale(2 * a * b, n * (n - 1))),
      soluzione: t('diverse.sol', { uno: `${fraz(a, n)} \\cdot ${fraz(b, n - 1)} = ${uno}`, due: `${fraz(b, n)} \\cdot ${fraz(a, n - 1)} = ${uno}`, somma: `${uno} + ${uno} = ${frazioneLatex(razionale(2 * a * b, n * (n - 1)))}` }),
    };
  }),
  generatore('D30-almeno-una-su-tre', 1840, (casuale) => {
    const [a, b] = [intero(casuale, 2, 7), intero(casuale, 3, 8)];
    const n = a + b;
    const [f, tutti] = [b * (b - 1) * (b - 2), n * (n - 1) * (n - 2)];
    return {
      testo: t('tre', { a, b }),
      risposta: ridotta(razionale(tutti - f, tutti)),
      soluzione: t('tre.sol', {
        passaggi: `${fraz(b, n)} \\cdot ${fraz(b - 1, n - 1)} \\cdot ${fraz(b - 2, n - 2)} = ${frazioneLatex(razionale(f, tutti))}`,
        tutto: `1 - ${frazioneLatex(razionale(f, tutti))} = ${frazioneLatex(razionale(tutti - f, tutti))}`,
      }),
    };
  }),
  generatore('D30-quante-palline', 1930, (casuale) => {
    const r = intero(casuale, 2, 5);
    const n = intero(casuale, r + 2, 16);
    const p = razionale(r * (r - 1), n * (n - 1));
    const prodotto = n * (n - 1);
    return {
      testo: t('quante', { r, p: frazioneLatex(p) }),
      risposta: risultato(n, { incognita: 'n' }),
      soluzione: t('quante.sol', { r, meno: r - 1, sopra: r * (r - 1), p: frazioneLatex(p), prodotto, valore: n, prima: n - 1 }),
    };
  }),
];

/** a/n per b/(n-1), con il risultato ridotto. */
function prodotto(a: number, b: number, n: number): string {
  const [intero, ridotto] = [fraz(a * b, n * (n - 1)), frazioneLatex(razionale(a * b, n * (n - 1)))];
  return `${fraz(a, n)} \\cdot ${fraz(b, n - 1)} = ${intero}${intero === ridotto ? '' : ` = ${ridotto}`}`;
}

/** Due palline prese una dopo l'altra, senza rimettere dentro la prima. */
function estrazione(casuale: Casuale) {
  const [a, b] = [intero(casuale, 2, 8), intero(casuale, 2, 8)];
  const n = a + b;
  const frazione = (x: number, y: number) => `${x}/${y}`;
  const rami = (rosse: number, blu: number) => [
    { nome: t('rossa'), testo: frazione(rosse, n - 1) },
    { nome: t('blu'), testo: frazione(blu, n - 1) },
  ];
  const figura = figuraLarga(
    t('fig', { r: frazione(a, n), l: frazione(b, n), rr: frazione(a - 1, n - 1), rl: frazione(b, n - 1), lr: frazione(a, n - 1), ll: frazione(b - 1, n - 1) }),
    albero([
      { nome: t('rossa'), testo: frazione(a, n), rami: rami(a - 1, b) },
      { nome: t('blu'), testo: frazione(b, n), rami: rami(a, b - 1) },
    ]),
  );
  return { a, b, n, base: t('base', { a, b }), figura };
}
