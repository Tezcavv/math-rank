import testi from '../../../content/it/numeri/B19.json';
import { intero, scegli } from '../../domain/casuale';
import { daA, euro, generatore, mcdInteri, num, ridotta, risultato, testiEsercizi } from '../aiuti';
import { razionale } from '../verifica/razionale';
import { fraz } from './N04';

const t = testiEsercizi(testi);

export const GENERATORI_B19 = [
  generatore('B19-decimale', 915, (casuale) => {
    const p = intero(casuale, 2, 98);
    const d = num(p / 100);
    if (casuale() < 0.5) {
      return { testo: t('inPercentuale', { d }), risposta: risultato(p, { percentuale: true }), soluzione: t('inPercentuale.sol', { d, p }) };
    }
    return { testo: t('inDecimale', { p }), risposta: risultato(p / 100), soluzione: t('inDecimale.sol', { p, d }) };
  }),
  generatore('B19-a-mente', 935, (casuale) => {
    const [p, b, a] = scegli(casuale, [[50, 2, 1], [25, 4, 1], [20, 5, 1], [10, 10, 1], [75, 4, 3]] as const);
    const parte = intero(casuale, 3, 25);
    const n = b * parte;
    return {
      testo: t('aMente', { p, n }),
      risposta: risultato(a * parte),
      soluzione: t(a === 1 ? 'unaParte.sol' : 'treParti.sol', { p, n, b, a, f: fraz(a, b), parte, valore: a * parte }),
    };
  }),
  generatore('B19-frazione', 955, (casuale) => {
    const p = scegli(casuale, daA(4, 98).filter((n) => n % 5 === 0 || n % 4 === 0));
    const m = mcdInteri(p, 100);
    return {
      testo: t('frazione', { p }),
      risposta: ridotta(razionale(p, 100)),
      soluzione: t('frazione.sol', { p, m, passaggi: `${fraz(p, 100)} = ${fraz(p / m, 100 / m)}` }),
    };
  }),
  generatore('B19-sconto', 985, (casuale) => {
    const [p, b] = scegli(casuale, [[50, 2], [25, 4], [20, 5], [10, 10]] as const);
    const n = 5 * intero(casuale, 4, 30);
    const s = n / b;
    return {
      testo: t(scegli(casuale, ['scarpe', 'libreria'] as const), { n, p }),
      risposta: risultato(n - s),
      soluzione: t('sconto.sol', { p, n, b, s: euro(s), f: fraz(1, b), valore: euro(n - s) }),
    };
  }),
];
