import testi from '../../../content/it/dati/D06.json';
import { type Casuale, intero, scegli } from '../../domain/casuale';
import { generatore, risultato, testiEsercizi } from '../aiuti';
import { figuraLarga } from '../figure';
import { insiemi } from '../grafici';

const t = testiEsercizi(testi);

export const GENERATORI_D06 = [
  generatore('D06-un-insieme', 720, (casuale) => {
    const { x, y, a, entrambi, b, fuori, n, figura } = classe(casuale);
    return {
      testo: t('uno', { n, x, y }),
      figura,
      risposta: risultato(a + entrambi),
      soluzione: t('uno.sol', { x, y, a, entrambi, b, fuori, valore: a + entrambi }),
    };
  }),
  generatore('D06-uno-solo', 750, (casuale) => {
    const { x, y, a, entrambi, b, n, figura } = classe(casuale);
    return {
      testo: t('solo', { n, x, y }),
      figura,
      risposta: risultato(a + b),
      soluzione: t('solo.sol', { x, y, a, entrambi, b, valore: a + b }),
    };
  }),
  generatore('D06-nessuno', 780, (casuale) => {
    const { x, y, a, entrambi, b, fuori, n, figura } = classe(casuale, true);
    return {
      testo: t('nessuno', { n, x, y }),
      figura,
      risposta: risultato(fuori),
      soluzione: t('nessuno.sol', { a, entrambi, b, p: a + entrambi + b, n, valore: fuori }),
    };
  }),
  generatore('D06-senza-disegno', 850, (casuale) => {
    const { x, y, a, entrambi, b, fuori, n } = classe(casuale);
    const [tuttiA, tuttiB] = [a + entrambi, b + entrambi];
    return {
      testo: t('parole', { n, x, y, tuttiA, tuttiB, entrambi }),
      risposta: risultato(fuori),
      soluzione: t('parole.sol', { tuttiA, tuttiB, s: tuttiA + tuttiB, entrambi, p: a + b + entrambi, n, valore: fuori }),
    };
  }),
];

/** Una classe divisa secondo due caratteristiche. Con coperto, il numero fuori dai due insiemi non si vede. */
function classe(casuale: Casuale, coperto = false) {
  const [x, y, nomeX, nomeY] = t(scegli(casuale, ['animali', 'mezzi', 'giochi'] as const)).split(';') as [string, string, string, string];
  const [a, entrambi, b, fuori] = [intero(casuale, 2, 9), intero(casuale, 2, 7), intero(casuale, 2, 9), intero(casuale, 2, 6)];
  const ultimo = coperto ? '?' : String(fuori);
  return {
    x, y, a, entrambi, b, fuori,
    n: a + entrambi + b + fuori,
    figura: figuraLarga(
      t('fig', { x, y, a, entrambi, b, fuori: ultimo }),
      insiemi([nomeX, nomeY], [String(a), String(entrambi), String(b), ultimo]),
    ),
  };
}
