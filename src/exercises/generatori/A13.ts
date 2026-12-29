import testi from '../../../content/it/algebra/A13.json';
import { intero, scegli } from '../../domain/casuale';
import { conSegno, daA, generatore, mcdInteri, poli, testiEsercizi } from '../aiuti';
import { frazioneLatex, lineare } from '../latex';
import { aNumero, razionale, type Razionale } from '../verifica/razionale';
import { disequazione, INVERSO, VERSI, type Verso } from './A09';
import { discriminante, trinomio } from './A12';

const t = testiEsercizi(testi);

/** Soluzione di un trinomio con x² positivo, date le due radici. */
function soluzione(verso: Verso, r1: Razionale, r2: Razionale): { valore: string; interni: boolean } {
  const [min, max] = (aNumero(r1) < aNumero(r2) ? [r1, r2] : [r2, r1]).map(frazioneLatex);
  const interni = verso === '<' || verso === '\\le';
  return {
    interni,
    valore: interni ? `${min} ${verso} x ${verso} ${max}` : `x ${INVERSO[verso]} ${min} \\lor x ${verso} ${max}`,
  };
}

function spiega(zeri: string, r1: Razionale, r2: Razionale, verso: Verso): string {
  const { valore, interni } = soluzione(verso, r1, r2);
  const radici = t('radici', { zeri, x1: frazioneLatex(r1), x2: frazioneLatex(r2) });
  return `${radici}\n\n${t(interni ? 'interni' : 'esterni', { valore })}`;
}

const altra = (casuale: () => number, a: number) => scegli(casuale, daA(-8, 8).filter((v) => v !== 0 && v !== a && v !== -a));

export const GENERATORI_A13 = [
  generatore('A13-fattori', 1650, (casuale) => {
    const a = conSegno(casuale, 1, 8);
    const b = altra(casuale, a);
    const verso = scegli(casuale, VERSI);
    const prodotto = `(${lineare(1, -a)})(${lineare(1, -b)})`;
    const [r1, r2] = [razionale(a), razionale(b)];
    return {
      testo: t('risolvi', { e: `${prodotto} ${verso} 0` }),
      risposta: disequazione(soluzione(verso, r1, r2).valore),
      soluzione: spiega(`${prodotto} = 0`, r1, r2, verso),
    };
  }),
  generatore('A13-trinomio', 1730, (casuale) => {
    const a = conSegno(casuale, 1, 8);
    const b = altra(casuale, a);
    const verso = scegli(casuale, VERSI);
    const e = trinomio(1, -(a + b), a * b);
    const [r1, r2] = [razionale(a), razionale(b)];
    return {
      testo: t('risolvi', { e: `${e} ${verso} 0` }),
      risposta: disequazione(soluzione(verso, r1, r2).valore),
      soluzione: spiega(`${e} = (${lineare(1, -a)})(${lineare(1, -b)}) = 0`, r1, r2, verso),
    };
  }),
  generatore('A13-segno-negativo', 1770, (casuale) => {
    const a = conSegno(casuale, 1, 7);
    const b = altra(casuale, a);
    const verso = scegli(casuale, VERSI);
    const cambiato = INVERSO[verso];
    const e = trinomio(1, -(a + b), a * b);
    const [r1, r2] = [razionale(a), razionale(b)];
    return {
      testo: t('risolvi', { e: `${trinomio(-1, a + b, -a * b)} ${verso} 0` }),
      risposta: disequazione(soluzione(cambiato, r1, r2).valore),
      soluzione: `${t('cambia', { e: `${e} ${cambiato} 0` })}\n\n${spiega(`(${lineare(1, -a)})(${lineare(1, -b)}) = 0`, r1, r2, cambiato)}`,
    };
  }),
  generatore('A13-frazionaria', 1850, (casuale) => {
    // (dx - n)(x - m)
    const d = intero(casuale, 2, 4);
    const n = scegli(casuale, daA(-7, 7).filter((v) => v !== 0 && mcdInteri(v, d) === 1));
    const m = scegli(casuale, daA(-5, 5).filter((v) => v !== 0 && d * v + n !== 0));
    const verso = scegli(casuale, VERSI);
    const e = trinomio(d, -(d * m + n), n * m);
    const [r1, r2] = [razionale(n, d), razionale(m)];
    return {
      testo: t('risolvi', { e: `${e} ${verso} 0` }),
      risposta: disequazione(soluzione(verso, r1, r2).valore),
      soluzione: spiega(`${e} = (${lineare(d, -n)})(${lineare(1, -m)}) = 0`, r1, r2, verso),
    };
  }),
  generatore(
    'A13-casi-speciali',
    1870,
    (casuale) => {
      const p = conSegno(casuale, 1, 7);
      const verso = scegli(casuale, VERSI);
      // (x - p)² + q: con q = 0 è un quadrato, con q > 0 è sempre positivo.
      const q = casuale() < 0.5 ? 0 : intero(casuale, 1, 9);
      const e = trinomio(1, -2 * p, p * p + q);
      const conQuadrato = { '<': 'nessuno', '\\le': 'uno', '>': 'tranne', '\\ge': 'tutti' } as const;
      const risposta = q === 0 ? conQuadrato[verso] : verso === '<' || verso === '\\le' ? 'nessuno' : 'tutti';
      const opzioni = ['tutti', 'nessuno', 'uno', 'tranne'] as const;
      return {
        testo: t('sempre', { e: `${e} ${verso} 0` }),
        risposta: { modo: 'scelta', opzioni: opzioni.map((nome) => t(nome)), corretta: opzioni.indexOf(risposta) },
        soluzione:
          q === 0
            ? t('quadrato', { q: `${e} = (${lineare(1, -p)})^2`, x: p })
            : t('delta', { d: discriminante(1, -2 * p, p * p + q) }),
      };
    },
    false,
  ),
  generatore('A13-da-sviluppare', 1940, (casuale) => {
    // (x + p)² < mx + n, che diventa (x - a)(x - b) < 0.
    const [p, a] = [conSegno(casuale, 1, 6), conSegno(casuale, 1, 7)];
    const b = scegli(casuale, daA(-8, 8).filter((v) => v !== 0 && Math.abs(v) !== Math.abs(a) && 2 * p + a + v !== 0));
    const verso = scegli(casuale, VERSI);
    const destra = lineare(2 * p + a + b, p * p - a * b);
    const e = trinomio(1, -(a + b), a * b);
    return {
      testo: t('risolvi', { e: `(${lineare(1, p)})^2 ${verso} ${destra}` }),
      risposta: disequazione(soluzione(verso, razionale(a), razionale(b)).valore),
      soluzione: `${t('sviluppa', {
        p1: `${poli([1, 'x^2'], [2 * p, 'x'], [p * p, ''])} ${verso} ${destra}`, p2: `${e} ${verso} 0`,
      })}\n\n${spiega(`(${lineare(1, -a)})(${lineare(1, -b)}) = 0`, razionale(a), razionale(b), verso)}`,
    };
  }),
];
