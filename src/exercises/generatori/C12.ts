import testi from '../../../content/it/algebra/C12.json';
import { intero, scegli } from '../../domain/casuale';
import { generatore, risultato, testiEsercizi } from '../aiuti';

const t = testiEsercizi(testi);

export const GENERATORI_C12 = [
  generatore('C12-spesa-divisa', 950, (casuale) => {
    const [n, k] = [intero(casuale, 6, 40), intero(casuale, 2, 5)];
    const b = intero(casuale, 2, 10);
    const tot = (k + 1) * n + b;
    return {
      testo: t('spesa', { tot, nome: t(`volte.${k}` as 'volte.2'), b }),
      risposta: risultato(n),
      soluzione: t('spesa.sol', { tot, b, k, parti: k + 1, senza: tot - b, valore: n }),
    };
  }),
  generatore('C12-abbonamento', 965, (casuale) => {
    const [d, n, ridotto] = [intero(casuale, 2, 6), intero(casuale, 5, 15), intero(casuale, 3, 8)];
    return {
      testo: t('abbonamento', { tessera: d * n, ridotto, intero: ridotto + d }),
      risposta: risultato(n),
      soluzione: t('abbonamento.sol', { tessera: d * n, ridotto, intero: ridotto + d, d, valore: n }),
    };
  }),
  generatore('C12-consecutivi', 980, (casuale) => {
    const [n, quanti] = [intero(casuale, 5, 60), scegli(casuale, [3, 5])];
    const lato = (quanti - 1) / 2;
    return {
      testo: t('consecutivi', { quanti, tot: quanti * n }),
      risposta: risultato(n + lato),
      soluzione: t('consecutivi.sol', { quanti, tot: quanti * n, n, lato, valore: n + lato }),
    };
  }),
  generatore('C12-monete', 995, (casuale) => {
    const [due, uno] = [intero(casuale, 3, 18), intero(casuale, 3, 18)];
    return {
      testo: t('monete', { n: due + uno, tot: 2 * due + uno }),
      risposta: risultato(due),
      soluzione: t('monete.sol', { n: due + uno, tot: 2 * due + uno, valore: due }),
    };
  }),
];
