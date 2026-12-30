import testi from '../../../content/it/numeri/B14.json';
import { intero, mescola, scegli } from '../../domain/casuale';
import { daA, generatore, num, risultato, testiEsercizi } from '../aiuti';

const t = testiEsercizi(testi);

export const GENERATORI_B14 = [
  generatore('B14-valore-cifra', 810, (casuale) => {
    const cifre = mescola(casuale, daA(1, 9)).slice(0, intero(casuale, 4, 6));
    const posto = intero(casuale, 1, cifre.length - 1);
    const cifra = cifre[cifre.length - 1 - posto]!;
    const peso = 10 ** posto;
    return {
      testo: t('cifra', { n: num(Number(cifre.join(''))), cifra }),
      risposta: risultato(cifra * peso),
      soluzione: t('cifra.sol', { nome: t(`posto.${posto}` as 'posto.1'), cifra, peso: num(peso), valore: num(cifra * peso) }),
    };
  }),
  generatore('B14-arrotonda', 830, (casuale) => {
    const peso = scegli(casuale, [10, 100, 1000]);
    // Mai a metà strada: lì l'arrotondamento è solo una convenzione.
    const coda = scegli(casuale, daA(1, 9).filter((n) => n !== 5)) * (peso / 10);
    const basso = peso * intero(casuale, 11, 89);
    const n = basso + coda;
    const alto = basso + peso;
    const valore = coda * 2 < peso ? basso : alto;
    return {
      testo: t('arrotonda', { n: num(n), nome: t(`a.${peso}` as 'a.10') }),
      risposta: risultato(valore),
      soluzione: t('arrotonda.sol', {
        n: num(n), basso: num(basso), alto: num(alto), sotto: num(coda), sopra: num(peso - coda), valore: num(valore),
      }),
    };
  }),
  generatore('B14-per-dieci', 855, (casuale) => {
    const [n, zeri] = [intero(casuale, 12, 480), intero(casuale, 1, 3)];
    const [p, grande] = [10 ** zeri, n * 10 ** zeri];
    const per = casuale() < 0.5;
    const [e, valore] = per ? [`${n} \\cdot ${num(p)}`, grande] : [`${num(grande)} : ${num(p)}`, n];
    return {
      testo: t('calcola', { e }),
      risposta: risultato(valore),
      soluzione: t(per ? 'per.sol' : 'diviso.sol', { zeri, p: num(p), passaggi: `${e} = ${num(valore)}` }),
    };
  }),
  generatore('B14-stima', 885, (casuale) => {
    const cifre = daA(1, 9).filter((n) => n !== 5);
    const numero = () => 10 * intero(casuale, 1, 8) + scegli(casuale, cifre);
    const [a, b] = [numero(), numero()];
    const [p, q] = [10 * Math.round(a / 10), 10 * Math.round(b / 10)];
    return {
      testo: t('stima', { a, b }),
      risposta: risultato(p * q),
      soluzione: t('stima.sol', { a, b, p, q, passaggi: `${p} \\cdot ${q} = ${num(p * q)}` }),
    };
  }),
];
