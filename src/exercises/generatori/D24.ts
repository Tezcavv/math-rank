import testi from '../../../content/it/dati/D24.json';
import { type Casuale, intero, mescola, scegli } from '../../domain/casuale';
import { daA, generatore, num, ridotta, risultato, testiEsercizi } from '../aiuti';
import { figuraLarga } from '../figure';
import { istogramma } from '../grafici';
import { razionale } from '../verifica/razionale';
import { passaggi } from './D12';
import { totale } from './D16';

const t = testiEsercizi(testi);

export const GENERATORI_D24 = [
  generatore('D24-da-una-classe-in-poi', 1530, (casuale) => {
    const { estremi, volte, n, figura, luogo } = classi(casuale);
    const i = intero(casuale, 1, 2);
    const f = totale(volte.slice(i));
    return {
      testo: `${t('base', { n, luogo })} ${t('daPoi', { eta: estremi[i]! })}`,
      figura,
      risposta: ridotta(razionale(f, n)),
      soluzione: t('daPoi.sol', { eta: estremi[i]!, conti: volte.slice(i).join(' + '), f, n, passaggi: passaggi(f, n) }),
    };
  }),
  generatore('D24-media-stimata', 1630, (casuale) => {
    const { estremi, volte, n, figura, luogo, centri, somma } = classi(casuale, true);
    return {
      testo: `${t('base', { n, luogo })} ${t('media')}`,
      figura,
      risposta: risultato(somma / n),
      soluzione: t('media.sol', {
        a: estremi[0]!, b: estremi[1]!, c: centri[0]!, centri: centri.join('$, $'),
        conti: centri.map((c, i) => `${c} \\cdot ${volte[i]!}`).join(' + '), somma, n, valore: num(somma / n),
      }),
    };
  }),
  generatore('D24-altezza-giusta', 1730, (casuale) => {
    const [l1, h1] = [5 * intero(casuale, 1, 4), intero(casuale, 2, 9)];
    const l2 = l1 * intero(casuale, 2, 4);
    const h2 = intero(casuale, 1, 8);
    const da = 10 * intero(casuale, 1, 4);
    return {
      testo: t('altezza', { da, a: da + l1, f1: h1 * l1, h1, b: da + l1 + l2, f2: h2 * l2 }),
      risposta: risultato(h2),
      soluzione: t('altezza.sol', { l1, l2, da, a: da + l1, b: da + l1 + l2, f1: h1 * l1, h1, f2: h2 * l2, valore: h2 }),
    };
  }),
  generatore('D24-dalle-altezze-al-totale', 1830, (casuale) => {
    const larghezze = mescola(casuale, [5, 10, 20]) as [number, number, number];
    const altezze = [intero(casuale, 1, 9), intero(casuale, 1, 9), intero(casuale, 1, 9)] as const;
    const da = 10 * intero(casuale, 0, 3);
    const [a, b, c] = larghezze.map((l, i) => l * altezze[i]!) as [number, number, number];
    const n = a + b + c;
    const estremi = [da, da + larghezze[0], da + larghezze[0] + larghezze[1], da + 35];
    return {
      testo: t('aree', { p: estremi[0]!, q: estremi[1]!, r: estremi[2]!, s: estremi[3]!, x: altezze[0], y: altezze[1], z: altezze[2] }),
      risposta: ridotta(razionale(b, n)),
      soluzione: t('aree.sol', { l: larghezze[0], m: larghezze[1], o: larghezze[2], x: altezze[0], y: altezze[1], z: altezze[2], a, b, c, n, passaggi: passaggi(b, n) }),
    };
  }),
  generatore('D24-mediana-stimata', 1930, (casuale) => {
    // La metà dei dati cade nella seconda classe, in un punto comodo.
    const larga = scegli(casuale, [10, 20]);
    const da = 10 * intero(casuale, 1, 4);
    const f = scegli(casuale, [10, 20]);
    const dentro = scegli(casuale, [(3 * f) / 10, (2 * f) / 5, f / 2, (3 * f) / 5]);
    // Dopo la seconda classe devono restare dei dati.
    const prima = scegli(casuale, daA(3, 15).filter((p) => p + 2 * dentro - f >= 2 || p === 15));
    const resto = prima + 2 * dentro - f;
    const n = 2 * (prima + dentro);
    const [a, avanti] = [da + larga, (dentro * larga) / f];
    return {
      testo: t('mediana', { da, a, b: a + larga, c: a + 2 * larga, prima, f, resto }),
      risposta: risultato(a + avanti),
      soluzione: t('mediana.sol', { n, meta: n / 2, prima, d: dentro, a, b: a + larga, f, larga, q: num(avanti), valore: num(a + avanti) }),
    };
  }),
];

/** Quattro classi di 10 anni. Con mediaSemplice, la media calcolata con i valori centrali ha al massimo un decimale. */
export function classi(casuale: Casuale, mediaSemplice = false) {
  for (;;) {
    const da = 10 * intero(casuale, 1, 4);
    const estremi = daA(0, 4).map((i) => da + 10 * i);
    const centri = estremi.slice(0, 4).map((v) => v + 5);
    const volte = centri.map(() => intero(casuale, 2, 12));
    const n = totale(volte);
    const somma = totale(centri.map((c, i) => c * volte[i]!));
    if (mediaSemplice && (10 * somma) % n !== 0) continue;
    const dati = volte.map((v, i) => t('classe', { a: estremi[i]!, b: estremi[i + 1]!, v })).join(', ');
    return { estremi, centri, volte, n, somma, luogo: scegli(casuale, t('luoghi').split(';')), figura: figuraLarga(t('fig', { dati }), istogramma(estremi, volte, 2)) };
  }
}
