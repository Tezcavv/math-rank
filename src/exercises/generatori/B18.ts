import testi from '../../../content/it/numeri/B18.json';
import { intero, scegli } from '../../domain/casuale';
import { daA, euro, generatore, num, risultato, testiEsercizi } from '../aiuti';

const t = testiEsercizi(testi);

export const GENERATORI_B18 = [
  generatore('B18-per-dieci', 915, (casuale) => {
    const [n, zeri] = [scegli(casuale, daA(102, 989).filter((v) => v % 10 !== 0)), intero(casuale, 1, 2)];
    const p = 10 ** zeri;
    const per = casuale() < 0.5;
    const [e, valore] = per ? [`${num(n / 100)} \\cdot ${p}`, (n * p) / 100] : [`${num(n / 10)} : ${p}`, n / 10 / p];
    return {
      testo: t('calcola', { e }),
      risposta: risultato(valore),
      soluzione: t(per ? 'per.sol' : 'diviso.sol', { p, posti: t(zeri === 1 ? 'unPosto' : 'duePosti'), passaggi: `${e} = ${num(valore)}` }),
    };
  }),
  generatore('B18-prodotto', 940, (casuale) => {
    const cifre = (min: number, max: number) => scegli(casuale, daA(min, max).filter((v) => v % 10 !== 0));
    const [a, b] = [cifre(11, 49), cifre(2, 29)];
    const e = `${num(a / 10)} \\cdot ${num(b / 10)}`;
    return {
      testo: t('calcola', { e }),
      risposta: risultato((a * b) / 100),
      soluzione: t('prodotto.sol', { interi: `${a} \\cdot ${b} = ${a * b}`, passaggi: `${e} = ${num((a * b) / 100)}` }),
    };
  }),
  generatore('B18-quoziente', 955, (casuale) => {
    const k = intero(casuale, 2, 9);
    const q = scegli(casuale, daA(11, 49).filter((v) => (v * k) % 10 !== 0));
    const e = `${num((k * q) / 10)} : ${k}`;
    return {
      testo: t('calcola', { e }),
      risposta: risultato(q / 10),
      soluzione: t('quoziente.sol', { interi: `${k * q} : ${k} = ${q}`, passaggi: `${e} = ${num(q / 10)}` }),
    };
  }),
  generatore('B18-al-chilo', 985, (casuale) => {
    // Peso in ettogrammi e prezzo in decimi di euro: il prodotto è in centesimi.
    const [w, p] = [scegli(casuale, [5, 15, 25, 4, 8, 12, 35, 14, 6]), intero(casuale, 12, 78)];
    const tot = w * p;
    return {
      testo: t(scegli(casuale, ['mele', 'formaggio'] as const), { w: num(w / 10), p: euro(p / 10) }),
      risposta: risultato(tot / 100),
      soluzione: t('chilo.sol', { passaggi: `${num(w / 10)} \\cdot ${euro(p / 10)} = ${euro(tot / 100)}` }),
    };
  }),
];
