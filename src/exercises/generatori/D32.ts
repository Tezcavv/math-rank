import testi from '../../../content/it/dati/D32.json';
import { intero, scegli } from '../../domain/casuale';
import { daA, generatore, num, risultato, testiEsercizi } from '../aiuti';
import { fraz } from './N04';

const t = testiEsercizi(testi);

export const GENERATORI_D32 = [
  generatore('D32-guadagno-medio', 1630, (casuale) => {
    const [n, k] = [scegli(casuale, [4, 5, 10, 20]), intero(casuale, 1, 3)];
    const [premio, costo] = [intero(casuale, 2, 20), intero(casuale, 1, 6)];
    const medio = (k * premio) / n;
    return {
      testo: t(k === 1 ? 'ruotaUno' : 'ruota', { n, k, premio, costo }),
      risposta: risultato(medio - costo),
      soluzione: t('ruota.sol', { n, k, premio, costo, f: fraz(k, n), medio: num(medio), valore: num(medio - costo) }),
    };
  }),
  generatore('D32-lotteria', 1730, (casuale) => {
    const n = scegli(casuale, [100, 200, 500]);
    const [grande, piccolo, quanti] = [50 * intero(casuale, 1, 6), 5 * intero(casuale, 1, 6), 2 * intero(casuale, 2, 5)];
    const totale = grande + quanti * piccolo;
    return {
      testo: t('lotteria', { n, grande, piccolo, quanti }),
      risposta: risultato(totale / n),
      soluzione: t('lotteria.sol', { n, grande, piccolo, quanti, p: quanti * piccolo, totale, valore: num(totale / n) }),
    };
  }),
  generatore('D32-premio-equo', 1830, (casuale) => {
    const [q, costo] = [intero(casuale, 3, 10), intero(casuale, 1, 6)];
    const p = scegli(casuale, daA(1, q - 1).filter((v) => (q * costo) % v === 0));
    const premio = (q * costo) / p;
    return {
      testo: t(p === 1 ? 'equoUno' : 'equo', { p, q, costo }),
      risposta: risultato(premio),
      soluzione: t(p === 1 ? 'equoUno.sol' : 'equo.sol', { p, q, costo, incasso: q * costo, valore: premio }),
    };
  }),
  generatore('D32-due-dadi', 1930, (casuale) => {
    const n = intero(casuale, 3, 6);
    const [vinci, k] = [intero(casuale, 2, 9), scegli(casuale, [2, 3, 4, 5])];
    // Si vince quando escono due numeri uguali: n casi su n².
    const partite = n * n * k;
    const perdi = scegli(casuale, daA(1, 5).filter((v) => vinci !== v * (n - 1)));
    const valore = n * k * vinci - (n * n - n) * k * perdi;
    return {
      testo: t(perdi === 1 ? 'doppioUno' : 'doppio', { n, vinci, perdi, partite }),
      risposta: risultato(valore),
      soluzione: t('doppio.sol', { n, n2: n * n, vinci, perdi, partite, f: fraz(1, n), belle: n * k, brutte: (n * n - n) * k, entra: n * k * vinci, esce: (n * n - n) * k * perdi, valore }),
    };
  }),
];
