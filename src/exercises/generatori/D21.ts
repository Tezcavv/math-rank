import testi from '../../../content/it/dati/D21.json';
import { intero } from '../../domain/casuale';
import { daA, generatore, ridotta, testiEsercizi } from '../aiuti';
import { figuraLarga } from '../figure';
import { albero } from '../grafici';
import { frazioneLatex } from '../latex';
import { razionale } from '../verifica/razionale';
import { fraz } from './N04';
import { passaggi } from './D12';

const t = testiEsercizi(testi);

export const GENERATORI_D21 = [
  generatore('D21-somma', 1130, (casuale) => {
    const n = intero(casuale, 3, 8);
    const s = intero(casuale, 3, 2 * n - 1);
    const coppie = daA(1, n).filter((a) => s - a >= 1 && s - a <= n);
    return {
      testo: t('somma', { n, s }),
      risposta: ridotta(razionale(coppie.length, n * n)),
      soluzione: t('somma.sol', { n, s, n2: n * n, coppie: coppie.map((a) => t('coppia', { a, b: s - a })).join(', '), f: coppie.length, passaggi: passaggi(coppie.length, n * n) }),
    };
  }),
  generatore('D21-stesso-colore', 1230, (casuale) => {
    const [a, b] = [intero(casuale, 1, 7), intero(casuale, 2, 7)];
    const n = a + b;
    return {
      testo: `${t(a === 1 ? 'sacchettoUna' : 'sacchetto', { a, b })} ${t('dueRosse')}`,
      figura: disegna(a, b),
      risposta: ridotta(razionale(a * a, n * n)),
      soluzione: t('dueRosse.sol', { f: fraz(a, n), passaggi: prodotto(a, a, n) }),
    };
  }),
  generatore('D21-colori-diversi', 1330, (casuale) => {
    const [a, b] = [intero(casuale, 1, 7), intero(casuale, 2, 7)];
    const n = a + b;
    return {
      testo: `${t(a === 1 ? 'sacchettoUna' : 'sacchetto', { a, b })} ${t('diverse')}`,
      figura: disegna(a, b),
      risposta: ridotta(razionale(2 * a * b, n * n)),
      soluzione: t('diverse.sol', { r: fraz(a, n), b: fraz(b, n), uno: `${fraz(a, n)} \\cdot ${fraz(b, n)} = ${fraz(a * b, n * n)}`, due: `${fraz(a * b, n * n)} + ${fraz(a * b, n * n)} = ${frazioneLatex(razionale(2 * a * b, n * n))}` }),
    };
  }),
  generatore('D21-almeno-una', 1430, (casuale) => {
    const [a, b] = [intero(casuale, 1, 7), intero(casuale, 2, 7)];
    const n = a + b;
    return {
      testo: `${t(a === 1 ? 'sacchettoUna' : 'sacchetto', { a, b })} ${t('almeno')}`,
      risposta: ridotta(razionale(n * n - b * b, n * n)),
      soluzione: t('almeno.sol', { blu: prodotto(b, b, n), tutto: `1 - ${frazioneLatex(razionale(b * b, n * n))} = ${frazioneLatex(razionale(n * n - b * b, n * n))}` }),
    };
  }),
];

/** a/n per b/n, con il risultato ridotto. */
function prodotto(a: number, b: number, n: number): string {
  const [intero, ridotto] = [fraz(a * b, n * n), frazioneLatex(razionale(a * b, n * n))];
  return `${fraz(a, n)} \\cdot ${fraz(b, n)} = ${intero}${intero === ridotto ? '' : ` = ${ridotto}`}`;
}

/** Due estrazioni con reinserimento, con le probabilità sui rami. */
function disegna(a: number, b: number) {
  const n = a + b;
  const [r, l] = [`${a}/${n}`, `${b}/${n}`];
  const seconda = () => [{ nome: t('rossa'), testo: r }, { nome: t('blu'), testo: l }];
  return figuraLarga(
    t('fig', { r, l }),
    albero([{ nome: t('rossa'), testo: r, rami: seconda() }, { nome: t('blu'), testo: l, rami: seconda() }]),
  );
}
