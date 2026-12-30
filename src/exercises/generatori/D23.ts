import testi from '../../../content/it/dati/D23.json';
import { intero, mescola, scegli } from '../../domain/casuale';
import { daA, generatore, num, ridotta, risultato, testiEsercizi } from '../aiuti';
import { figuraLarga } from '../figure';
import { barre } from '../grafici';
import { frazioneLatex } from '../latex';
import { razionale } from '../verifica/razionale';
import { passaggi } from './D12';
import { totale } from './D16';
import { conMediaPesata } from './D19';

const t = testiEsercizi(testi);

export const GENERATORI_D23 = [
  generatore('D23-sopra-la-media', 1450, (casuale) => {
    const { voti, volte, n, somma } = conMediaPesata(casuale, true);
    const media = somma / n;
    const f = totale(volte.filter((_, i) => voti[i]! > media));
    return {
      testo: t('sopra', { n, luogo: scegli(casuale, t('luoghi').split(';')) }),
      figura: figuraLarga(
        t('sopra.fig', { dati: voti.map((v, i) => t('voto', { v, f: volte[i]! })).join(', ') }),
        barre(voti.map(String), volte, 1),
      ),
      risposta: ridotta(razionale(f, n)),
      soluzione: t('sopra.sol', { conti: voti.map((v, i) => `${v} \\cdot ${volte[i]!}`).join(' + '), somma, n, media: num(media), f, passaggi: passaggi(f, n) }),
    };
  }),
  generatore('D23-somma-attesa', 1470, (casuale) => {
    const n = intero(casuale, 3, 6);
    const s = intero(casuale, 3, 2 * n - 1);
    const f = daA(1, n).filter((a) => s - a >= 1 && s - a <= n).length;
    const k = scegli(casuale, [5, 10, 20]);
    return {
      testo: t('attesa', { n, s, prove: n * n * k }),
      risposta: risultato(f * k),
      soluzione: t('attesa.sol', { n, s, n2: n * n, f, passaggi: passaggi(f, n * n), p: frazioneLatex(razionale(f, n * n)), prove: n * n * k, valore: f * k }),
    };
  }),
  generatore('D23-media-di-percentuali', 1480, (casuale) => {
    const p = 10 * intero(casuale, 2, 7);
    const [a, b] = mescola(casuale, daA(10, 40)).slice(0, 2).map((v) => 2 * v) as [number, number];
    const media = (p * a + (100 - p) * b) / 100;
    return {
      testo: t('percentuali', { p, a, b }),
      risposta: risultato(media),
      soluzione: t('percentuali.sol', { p, q: 100 - p, a, b, x: num((p * a) / 100), y: num(((100 - p) * b) / 100), valore: num(media) }),
    };
  }),
  generatore('D23-dato-nascosto', 1490, (casuale) => {
    const [x, y] = [intero(casuale, 4, 12), intero(casuale, 4, 12)];
    const media = Math.max(x, y) + intero(casuale, 2, 5);
    const mediana = media - 1;
    // In ordine: a, b, mediana, d, massimo. Si conoscono i primi due, la mediana, il campo e la media.
    const [a, b] = [Math.min(x, y), Math.max(x, y)];
    const resto = 5 * media - a - b - mediana;
    const max = Math.ceil(resto / 2) + intero(casuale, 1, 3);
    const d = resto - max;
    if (d < mediana) return nascosto(a, b, mediana, mediana + 2, mediana + 5 + ((5 - ((a + b + 3 * mediana + 7) % 5)) % 5));
    return nascosto(a, b, mediana, d, max);
  }),
];

/** Cinque dati ordinati: si danno i primi tre indirettamente e si cerca il quarto. */
function nascosto(a: number, b: number, c: number, d: number, e: number) {
  const somma = a + b + c + d + e;
  return {
    testo: t('nascosto', { a, b, c, campo: e - a, media: num(somma / 5) }),
    risposta: risultato(d),
    soluzione: t('nascosto.sol', { a, b, c, campo: e - a, e, media: num(somma / 5), somma, p: a + b + c + e, valore: d }),
  };
}
