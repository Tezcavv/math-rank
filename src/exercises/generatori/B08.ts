import testi from '../../../content/it/numeri/B08.json';
import { intero, scegli } from '../../domain/casuale';
import { generatore, risultato, testiEsercizi } from '../aiuti';

const t = testiEsercizi(testi);

export const GENERATORI_B08 = [
  generatore('B08-prime-tabelline', 610, (casuale) => {
    const [a, b] = [intero(casuale, 2, 5), intero(casuale, 2, 10)];
    const volte = Array.from({ length: a }, () => b).join(' + ');
    return {
      testo: t('calcola', { e: `${a} \\cdot ${b}` }),
      risposta: risultato(a * b),
      soluzione: t('prime.sol', { a, b, passaggi: `${a} \\cdot ${b} = ${volte} = ${a * b}` }),
    };
  }),
  generatore('B08-tabelline-difficili', 650, (casuale) => {
    const [a, b] = [intero(casuale, 6, 9), intero(casuale, 3, 9)];
    const e = casuale() < 0.5 ? `${a} \\cdot ${b}` : `${b} \\cdot ${a}`;
    return {
      testo: t('calcola', { e }),
      risposta: risultato(a * b),
      soluzione: t('difficili.sol', {
        a, r: a - 5, passaggi: `${e} = 5 \\cdot ${b} + ${a - 5} \\cdot ${b} = ${5 * b} + ${(a - 5) * b} = ${a * b}`,
      }),
    };
  }),
  generatore('B08-problema', 680, (casuale) => {
    const [a, b] = [intero(casuale, 3, 9), intero(casuale, 3, 9)];
    return {
      testo: t(scegli(casuale, ['scatole', 'tavoli', 'biglietti'] as const), { a, b }),
      risposta: risultato(a * b),
      soluzione: t('problema.sol', { a, b, valore: a * b }),
    };
  }),
  generatore('B08-due-passaggi', 745, (casuale) => {
    const [a, b] = [intero(casuale, 3, 9), intero(casuale, 4, 9)];
    const c = intero(casuale, 3, b * 2);
    return {
      testo: t('avanzano', { a, b, c }),
      risposta: risultato(a * b - c),
      soluzione: t('avanzano.sol', { a, b, c, tot: a * b, valore: a * b - c }),
    };
  }),
];
