import testi from '../../../content/it/dati/D22.json';
import { intero, scegli } from '../../domain/casuale';
import { daA, generatore, mcdInteri, mcmInteri, ridotta, risultato, testiEsercizi } from '../aiuti';
import { frazioneLatex } from '../latex';
import { razionale } from '../verifica/razionale';
import { fraz, propria } from './N04';

const t = testiEsercizi(testi);

export const GENERATORI_D22 = [
  generatore('D22-contrario', 1120, (casuale) => {
    if (casuale() < 0.5) {
      const p = 5 * intero(casuale, 1, 19);
      return {
        testo: t('pioggia', { p, luogo: scegli(casuale, t('luoghi').split(';')) }),
        risposta: { ...risultato(100 - p), percentuale: true },
        soluzione: t('pioggia.sol', { p, valore: 100 - p }),
      };
    }
    const [a, b] = propria(casuale, 15, 3);
    return {
      testo: t('contrario', { f: fraz(a, b) }),
      risposta: ridotta(razionale(b - a, b)),
      soluzione: t('contrario.sol', { f: fraz(a, b), valore: fraz(b - a, b) }),
    };
  }),
  generatore('D22-attesi', 1230, (casuale) => {
    const q = intero(casuale, 4, 10);
    const p = scegli(casuale, daA(1, q - 1));
    const n = q * scegli(casuale, [10, 15, 20, 30, 50]);
    return {
      testo: t(p === 1 ? 'attesiUno' : 'attesi', { p, q, n }),
      risposta: risultato((n * p) / q),
      soluzione: t('attesi.sol', { n, f: frazioneLatex(razionale(p, q)), valore: (n * p) / q }),
    };
  }),
  generatore('D22-dai-dati-al-sacchetto', 1330, (casuale) => {
    const q = scegli(casuale, [10, 12, 15, 20, 25]);
    const p = intero(casuale, 2, q - 2);
    const k = scegli(casuale, [10, 20, 30, 40]);
    return {
      testo: t('stima', { n: q * k, volte: p * k, q }),
      risposta: risultato(p),
      soluzione: t('stima.sol', { n: q * k, volte: p * k, q, f: frazioneLatex(razionale(p, q)), valore: p }),
    };
  }),
  generatore('D22-incompatibili', 1430, (casuale) => {
    const [b, d] = [intero(casuale, 3, 8), intero(casuale, 3, 8)];
    const f = razionale(1, b);
    const g = razionale(scegli(casuale, daA(1, d - 2).filter((x) => mcdInteri(x, d) === 1)), d);
    const m = mcmInteri(b, d);
    const n = m * intero(casuale, 1, 3) * (m < 12 ? 2 : 1);
    const [rosse, blu] = [n / b, (n * Number(g.n)) / d];
    return {
      testo: t('incompatibili', { n, f: frazioneLatex(f), g: frazioneLatex(g) }),
      risposta: risultato(n - rosse - blu),
      soluzione: t('incompatibili.sol', { n, f: frazioneLatex(f), g: frazioneLatex(g), rosse, blu, valore: n - rosse - blu }),
    };
  }),
];
