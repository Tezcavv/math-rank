import testi from '../../../content/it/dati/D03.json';
import { intero, scegli } from '../../domain/casuale';
import { daA, generatore, risultato, testiEsercizi } from '../aiuti';

const t = testiEsercizi(testi);

export const GENERATORI_D03 = [
  generatore('D03-che-tipo', 515, (casuale) => {
    const [a, b] = [intero(casuale, 2, 9), intero(casuale, 2, 9)];
    const caso = intero(casuale, 0, 2) as 0 | 1 | 2;
    const evento = t(`evento.${caso}`);
    return {
      testo: t('tipo', { a, b, evento }),
      risposta: { modo: 'scelta', opzioni: [t('certo'), t('possibile'), t('impossibile')], corretta: caso },
      soluzione: t(`tipo.sol.${caso}`),
    };
  }, false),
  generatore('D03-casi-possibili', 540, (casuale) => {
    const n = intero(casuale, 6, 20);
    const k = intero(casuale, 2, n - 2);
    return {
      testo: t('ruota', { n, k }),
      risposta: risultato(n - k),
      soluzione: t('ruota.sol', { n, k, dopo: k + 1, valore: n - k }),
    };
  }),
  generatore('D03-rendere-certo', 570, (casuale) => {
    const [a, b] = [intero(casuale, 2, 10), intero(casuale, 2, 9)];
    return {
      testo: t('togli', { n: a + b, a }),
      risposta: risultato(b),
      soluzione: t('togli.sol', { n: a + b, a, valore: b }),
    };
  }),
  generatore('D03-quante-per-essere-certi', 595, (casuale) => {
    const [a, b] = [intero(casuale, 2, 9), intero(casuale, 2, 9)];
    return {
      testo: t('prendi', { a, b }),
      risposta: risultato(b + 1),
      soluzione: t('prendi.sol', { b, valore: b + 1 }),
    };
  }),
  generatore('D03-una-per-colore', 660, (casuale) => {
    const a = intero(casuale, 2, 9);
    const b = scegli(casuale, daA(2, 9).filter((n) => n !== a));
    const [maggiore, colore] = a > b ? [a, t('rosse')] : [b, t('blu')];
    return {
      testo: t('entrambe', { a, b }),
      risposta: risultato(maggiore + 1),
      soluzione: t('entrambe.sol', { maggiore, colore, valore: maggiore + 1 }),
    };
  }),
];
