import testi from '../../../content/it/funzioni/F07.json';
import { intero, scegli } from '../../domain/casuale';
import { generatore, num, risultato, testiEsercizi } from '../aiuti';

const t = testiEsercizi(testi);

export const GENERATORI_F07 = [
  generatore('F07-quanto-costa', 1130, (casuale) => {
    const [q, m, x] = [intero(casuale, 3, 25), intero(casuale, 3, 19) / 2, intero(casuale, 3, 12)];
    return {
      testo: t(scegli(casuale, ['noleggio', 'idraulico'] as const), { q, m: num(m), x }),
      risposta: risultato(q + m * x),
      soluzione: t('costa.sol', { q, m: num(m), x, p: num(m * x), valore: num(q + m * x) }),
    };
  }),
  generatore('F07-quante-ore', 1230, (casuale) => {
    const [q, m, x] = [intero(casuale, 3, 25), intero(casuale, 2, 12), intero(casuale, 3, 15)];
    return {
      testo: t(scegli(casuale, ['oreNoleggio', 'oreIdraulico'] as const), { q, m, y: q + m * x }),
      risposta: risultato(x),
      soluzione: t('ore.sol', { q, m, y: q + m * x, p: m * x, valore: x }),
    };
  }),
  generatore('F07-la-parte-fissa', 1330, (casuale) => {
    const [q, m, x1, dx] = [intero(casuale, 4, 30), intero(casuale, 2, 12), intero(casuale, 2, 5), intero(casuale, 2, 5)];
    const [y1, y2] = [q + m * x1, q + m * (x1 + dx)];
    return {
      testo: t(scegli(casuale, ['fissa', 'fissaPeso'] as const), { x1, y1, x2: x1 + dx, y2 }),
      risposta: risultato(q),
      soluzione: t('fissa.sol', { x1, y1, x2: x1 + dx, y2, dx, dy: y2 - y1, m, p: m * x1, valore: q }),
    };
  }),
  generatore('F07-quando-finisce', 1430, (casuale) => {
    const [m, fine] = [intero(casuale, 2, 9), intero(casuale, 10, 20)];
    const x1 = intero(casuale, 2, 4);
    const x2 = x1 + intero(casuale, 2, 4);
    const [y1, y2] = [m * (fine - x1), m * (fine - x2)];
    return {
      testo: t(scegli(casuale, ['serbatoio', 'candela'] as const), { x1, y1, x2, y2 }),
      risposta: risultato(fine),
      soluzione: t('finisce.sol', { x1, y1, x2, y2, dx: x2 - x1, dy: y1 - y2, m, resto: fine - x2, valore: fine }),
    };
  }),
];
