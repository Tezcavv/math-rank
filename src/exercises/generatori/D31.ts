import testi from '../../../content/it/dati/D31.json';
import { intero, scegli } from '../../domain/casuale';
import { conSegno, daA, generatore, num, par, risultato, testiEsercizi } from '../aiuti';
import { coordinate, figuraLarga, type Punto } from '../figure';
import { assi, tabella } from '../grafici';

const t = testiEsercizi(testi);

/** Altezze senza alcun legame con la posizione. */
const SPARSI = [5, 8, 2, 7, 4, 1, 8, 2, 6];

export const GENERATORI_D31 = [
  generatore('D31-che-legame', 1620, (casuale) => {
    const caso = intero(casuale, 0, 2) as 0 | 1 | 2;
    const punti = daA(1, 9).map((x): Punto => {
      if (caso === 2) return [x, SPARSI[x - 1]! + intero(casuale, 0, 1)];
      return [x, Math.min(10, Math.max(1, (caso === 0 ? x : 10 - x) + intero(casuale, -1, 1)))];
    });
    return {
      testo: t('legame', { luogo: scegli(casuale, t('luoghi').split(';')), dati: scegli(casuale, t('dati').split(';')) }),
      figura: figuraLarga(t('fig', { punti: punti.map(coordinate).join(', ') }), assi({ nome: 'x', massimo: 10, passo: 2 }, { nome: 'y', massimo: 10, passo: 2 }, { punti })),
      risposta: { modo: 'scelta', opzioni: [t('sale'), t('scende'), t('nessuno')], corretta: caso },
      soluzione: t(`legame.sol.${caso}`),
    };
  }, false),
  generatore('D31-tabella-doppia', 1640, (casuale) => {
    const n = scegli(casuale, [20, 25, 40, 50]);
    const a = scegli(casuale, daA(2, n - 2).filter((v) => (100 * v) % n === 0));
    const [c, d] = [intero(casuale, 5, 45), intero(casuale, 5, 45)];
    return {
      testo: t('doppia', { luogo: scegli(casuale, t('luoghi').split(';')), attivita: scegli(casuale, t('attivita').split(';')) }),
      figura: figuraLarga(
        t('doppia.fig', { a, b: n - a, c, d }),
        tabella([['', t('si'), t('no')], [t('giovani'), String(a), String(n - a)], [t('adulti'), String(c), String(d)]]),
      ),
      risposta: { ...risultato((100 * a) / n), percentuale: true },
      soluzione: t('doppia.sol', { a, b: n - a, n, valore: (100 * a) / n }),
    };
  }),
  generatore('D31-previsione', 1730, (casuale) => {
    const [m, q, x] = [intero(casuale, 3, 20) / 2, intero(casuale, 10, 60), intero(casuale, 6, 24)];
    const vero = m * x + q + intero(casuale, 2, 9);
    return {
      testo: t('previsione', { m: num(m), q, x, vero: num(vero) }),
      risposta: risultato(vero - m * x - q),
      soluzione: t('previsione.sol', { m: num(m), q, x, p: num(m * x), previsto: num(m * x + q), vero: num(vero), valore: num(vero - m * x - q) }),
    };
  }),
  generatore('D31-retta-dal-punto-medio', 1830, (casuale) => {
    const [mx, my, m, dx] = [intero(casuale, 5, 12), intero(casuale, 30, 60), conSegno(casuale, 2, 4), conSegno(casuale, 2, 4)];
    return {
      testo: t(m > 0 ? 'baricentroSale' : 'baricentroScende', { mx, my, m: Math.abs(m), x: mx + dx }),
      risposta: risultato(my + m * dx),
      soluzione: t('baricentro.sol', { mx, my, x: mx + dx, m, dx, d: m * dx, dPar: par(m * dx), dxPar: par(dx), valore: my + m * dx }),
    };
  }),
  generatore('D31-due-gruppi', 1930, (casuale) => {
    const [x1, passo, m] = [intero(casuale, 2, 5), intero(casuale, 3, 6), intero(casuale, 2, 6)];
    const y1 = intero(casuale, 15, 30);
    const [x2, y2] = [x1 + passo, y1 + m * passo];
    const altro = x2 + intero(casuale, 2, 5);
    // Tre punti intorno a ogni punto medio.
    const gruppo = (x: number, y: number, s: number): Punto[] => [[x - 1, y - s], [x, y + 2 * s], [x + 1, y - s]];
    const [primo, secondo] = [gruppo(x1, y1, intero(casuale, 1, 4)), gruppo(x2, y2, -intero(casuale, 1, 4))];
    return {
      testo: t('gruppi', { primo: primo.map(coordinate).join(', '), secondo: secondo.map(coordinate).join(', '), x: altro }),
      risposta: risultato(y2 + m * (altro - x2)),
      soluzione: t('gruppi.sol', { p: coordinate([x1, y1]), q: coordinate([x2, y2]), y1, y2, dy: y2 - y1, dx: passo, m, x: altro, x2, dopo: altro - x2, d: m * (altro - x2), valore: y2 + m * (altro - x2) }),
    };
  }),
];
