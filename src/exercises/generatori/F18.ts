import testi from '../../../content/it/funzioni/F18.json';
import { intero, mescola, scegli } from '../../domain/casuale';
import { conSegno, daA, generatore, testiEsercizi } from '../aiuti';
import { frazioneLatex, lineare } from '../latex';
import { razionale } from '../verifica/razionale';
import { disequazione } from './A09';
import { soluzioniDi, trinomio } from './A12';

const t = testiEsercizi(testi);

export const GENERATORI_F18 = [
  generatore('F18-radice', 1640, (casuale) => {
    const [a, b] = [conSegno(casuale, 2, 6), conSegno(casuale, 1, 12)];
    const zero = frazioneLatex(razionale(-b, a));
    const valore = `x ${a > 0 ? '\\ge' : '\\le'} ${zero}`;
    return {
      testo: t('dominio', { f: `\\sqrt{${lineare(a, b)}}` }),
      risposta: disequazione(valore),
      soluzione: t(a > 0 ? 'radice.sol' : 'radiceMeno.sol', { p1: `${lineare(a, b)} \\ge 0`, p2: `${lineare(a, 0)} \\ge ${-b}`, valore }),
    };
  }),
  generatore('F18-denominatore', 1740, (casuale) => {
    const [p, q] = mescola(casuale, daA(-7, 7).filter((v) => v !== 0)).slice(0, 2) as [number, number];
    const [m, n] = [conSegno(casuale, 1, 5), conSegno(casuale, 1, 9)];
    const e = trinomio(1, -(p + q), p * q);
    return {
      testo: t('esclusi', { f: `\\frac{${lineare(m, n)}}{${e}}` }),
      risposta: soluzioniDi(String(p), String(q)),
      soluzione: t('esclusi.sol', { e: `${e} = 0`, fattori: `(${lineare(1, -p)})(${lineare(1, -q)}) = 0`, p, q }),
    };
  }),
  generatore('F18-radice-di-un-trinomio', 1840, (casuale) => {
    const p = intero(casuale, -7, 4);
    const [q, s] = [p + intero(casuale, 1, 8), scegli(casuale, [1, -1])];
    const e = trinomio(s, -s * (p + q), s * p * q);
    const valore = s > 0 ? `x \\le ${p} \\lor x \\ge ${q}` : `${p} \\le x \\le ${q}`;
    return {
      testo: t('dominio', { f: `\\sqrt{${e}}` }),
      risposta: disequazione(valore),
      soluzione: t(s > 0 ? 'trinomio.sol' : 'trinomioMeno.sol', { e: `${e} \\ge 0`, p, q, valore }),
    };
  }),
  generatore('F18-due-condizioni', 1930, (casuale) => {
    const [a, b] = [intero(casuale, -8, 3), intero(casuale, 4, 12)];
    const [da, fino] = [lineare(1, -a), lineare(-1, b)];
    const frazione = casuale() < 0.5;
    const valore = `${a} \\le x ${frazione ? '<' : '\\le'} ${b}`;
    return {
      testo: t('dominio', { f: frazione ? `\\frac{\\sqrt{${da}}}{\\sqrt{${fino}}}` : `\\sqrt{${da}} + \\sqrt{${fino}}` }),
      risposta: disequazione(valore),
      soluzione: t(frazione ? 'frazione.sol' : 'somma.sol', { da, fino, a, b, valore }),
    };
  }),
];
