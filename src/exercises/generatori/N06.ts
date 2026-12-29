import testi from '../../../content/it/numeri/N06.json';
import { intero, scegli } from '../../domain/casuale';
import { daA, generatore, inForma, mcdInteri, num, ridotta, risultato, senzaPunto, testiEsercizi } from '../aiuti';
import { quoziente, razionale, somma } from '../verifica/razionale';
import { fraz } from './N04';
import { finoA } from './N05';
import { frazioneLatex } from '../latex';

const t = testiEsercizi(testi);

export const GENERATORI_N06 = [
  generatore('N06-in-decimale', 1120, (casuale) => {
    const b = scegli(casuale, [4, 5, 8, 20, 25, 40, 50]);
    const a = scegli(casuale, daA(1, 2 * b - 1).filter((n) => mcdInteri(n, b) === 1));
    const potenza = [10, 100, 1000].find((p) => p % b === 0)!;
    const k = potenza / b;
    const passaggi = `${fraz(a, b)} = ${fraz(`${a} \\cdot ${k}`, `${b} \\cdot ${k}`)} = ${fraz(a * k, potenza)} = ${num(a / b)}`;
    return {
      testo: t('inDecimale', { e: fraz(a, b) }),
      risposta: inForma(senzaPunto(a / b), { tipo: 'decimale' }),
      soluzione: t('inDecimale.sol', { k, passaggi }),
    };
  }),
  generatore('N06-da-decimale', 1150, (casuale) => {
    const potenza = scegli(casuale, [100, 1000]);
    const n = scegli(casuale, [5, 15, 25, 35, 45, 12, 24, 32, 64, 75, 85, 125, 375, 625, 175]) * (casuale() < 0.3 ? 3 : 1);
    const valore = razionale(n, potenza);
    return {
      testo: t('daDecimale', { e: num(n / potenza) }),
      risposta: ridotta(valore),
      soluzione: t('daDecimale.sol', { passaggi: finoA(`${num(n / potenza)} = ${fraz(n, potenza)}`, valore) }),
    };
  }),
  generatore('N06-operazioni', 1180, (casuale) => {
    const [a, b] = [intero(casuale, 2, 49), intero(casuale, 2, 12)];
    if (casuale() < 0.5) {
      const [p, q] = [scegli(casuale, [10, 100]), 10];
      const e = `${num(a / p)} \\cdot ${num(b / q)}`;
      const valore = (a * b) / (p * q);
      return {
        testo: t('calcola', { e }),
        risposta: risultato(valore),
        soluzione: t('prodotto.sol', {
          interi: `${a} \\cdot ${b} = ${a * b}`,
          cifre: num(a / p).replace(/^\d+(\{,\})?/, '').length + num(b / q).replace(/^\d+(\{,\})?/, '').length,
          passaggi: `${e} = ${num(valore)}`,
        }),
      };
    }
    const k = scegli(casuale, [10, 100]);
    const divisore = b % 10 === 0 ? b + 1 : b;
    const e = `${num((a * divisore) / k)} : ${num(divisore / k)}`;
    return {
      testo: t('calcola', { e }),
      risposta: risultato(a),
      soluzione: t('quoziente.sol', { k, passaggi: `${e} = ${a * divisore} : ${divisore} = ${a}` }),
    };
  }),
  generatore('N06-periodico', 1230, (casuale) => {
    const intera = intero(casuale, 0, 4);
    const cifre = scegli(casuale, [1, 2]);
    const periodo = cifre === 1 ? intero(casuale, 1, 8) : scegli(casuale, daA(1, 98).filter((n) => n % 11 !== 0));
    const scritto = String(periodo).padStart(cifre, '0');
    const nove = 10 ** cifre - 1;
    const tutto = intera * 10 ** cifre + periodo;
    const valore = razionale(tutto - intera, nove);
    const e = `${intera}{,}\\overline{${scritto}}`;
    const conto = intera ? `${fraz(`${tutto} - ${intera}`, nove)} = ` : '';
    return {
      testo: t('periodico', { e }),
      risposta: ridotta(valore),
      soluzione: t('periodico.sol', { passaggi: finoA(`${e} = ${conto}${fraz(tutto - intera, nove)}`, valore) }),
    };
  }),
  generatore('N06-misto', 1280, (casuale) => {
    const [intera, anti, periodo] = [intero(casuale, 0, 2), intero(casuale, 0, 9), intero(casuale, 1, 8)];
    const fuori = anti === periodo ? (anti + 1) % 10 : anti;
    const prima = intera * 10 + fuori;
    const tutto = prima * 10 + periodo;
    const valore = razionale(tutto - prima, 90);
    const e = `${intera}{,}${fuori}\\overline{${periodo}}`;
    const conto = prima ? `${fraz(`${tutto} - ${prima}`, 90)} = ` : '';
    return {
      testo: t('periodico', { e }),
      risposta: ridotta(valore),
      soluzione: t('misto.sol', { passaggi: finoA(`${e} = ${conto}${fraz(tutto - prima, 90)}`, valore) }),
    };
  }),
  generatore('N06-con-periodico', 1350, (casuale) => {
    const p = intero(casuale, 1, 8);
    const b = scegli(casuale, [2, 3, 4, 6, 12]);
    const a = scegli(casuale, daA(1, b - 1).filter((n) => mcdInteri(n, b) === 1));
    const periodico = razionale(p, 9);
    const valore = somma(periodico, razionale(a, b));
    const e = `0{,}\\overline{${p}} + ${fraz(a, b)}`;
    return {
      testo: t('calcolaFrazione', { e }),
      risposta: ridotta(valore),
      soluzione: t('conPeriodico.sol', {
        frazione: finoA(`0{,}\\overline{${p}} = ${fraz(p, 9)}`, periodico),
        fine: `${frazioneLatex(periodico)} + ${fraz(a, b)} = ${frazioneLatex(valore)}`,
      }),
    };
  }),
  generatore('N06-espressione', 1440, (casuale) => {
    // (0,periodico + decimale) : decimale
    const p = intero(casuale, 1, 8);
    const [c, d] = [scegli(casuale, [5, 15, 25, 2, 4, 12]), scegli(casuale, [25, 75, 5, 2, 4, 15])];
    const [decimale, divisore] = [razionale(c, 10), razionale(d, d >= 25 ? 100 : 10)];
    const periodico = razionale(p, 9);
    const parentesi = somma(periodico, decimale);
    const valore = quoziente(parentesi, divisore);
    const [x, y] = [num(c / 10), num(d >= 25 ? d / 100 : d / 10)];
    return {
      testo: t('calcolaFrazione', { e: `(0{,}\\overline{${p}} + ${x}) : ${y}` }),
      risposta: ridotta(valore),
      soluzione: t('espressione.sol', {
        prima: finoA(`0{,}\\overline{${p}} = ${fraz(p, 9)}`, periodico),
        seconda: `${x} = ${frazioneLatex(decimale)}`,
        terza: `${y} = ${frazioneLatex(divisore)}`,
        parentesi: `${frazioneLatex(periodico)} + ${frazioneLatex(decimale)} = ${frazioneLatex(parentesi)}`,
        fine: `${frazioneLatex(parentesi)} : ${frazioneLatex(divisore)} = ${frazioneLatex(valore)}`,
      }),
    };
  }),
];
