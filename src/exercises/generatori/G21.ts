import testi from '../../../content/it/geometria/G21.json';
import { intero, scegli } from '../../domain/casuale';
import { conPi, daA, generatore, piGreco, testiEsercizi } from '../aiuti';
import { cerchio, corona, figura, settore } from '../figure';

const t = testiEsercizi(testi);

export const GENERATORI_G21 = [
  generatore('G21-formule', 1130, (casuale) => {
    const r = intero(casuale, 2, 25);
    const area = casuale() < 0.5;
    return {
      testo: t(area ? 'area' : 'circonferenza', { r }),
      figura: figura(t('raggio.fig', { r }), cerchio({ raggio: `${r} cm` })),
      risposta: conPi(area ? r * r : 2 * r),
      soluzione: t(area ? 'area.sol' : 'circonferenza.sol', { r, valore: area ? r * r : 2 * r }),
    };
  }),
  generatore('G21-al-contrario', 1230, (casuale) => {
    const r = intero(casuale, 2, 20);
    const versoArea = casuale() < 0.5;
    return {
      testo: t(versoArea ? 'daCirconferenza' : 'daArea', { c: 2 * r, a: r * r }),
      risposta: conPi(versoArea ? r * r : 2 * r),
      soluzione: t(versoArea ? 'daCirconferenza.sol' : 'daArea.sol', { c: 2 * r, a: r * r, r }),
    };
  }),
  generatore('G21-corona', 1330, (casuale) => {
    const r = intero(casuale, 2, 12);
    const R = r + intero(casuale, 1, 8);
    return {
      testo: t('corona', { r, R }),
      figura: figura(t('corona.fig', { r, R }), corona(r, R)),
      risposta: conPi(R * R - r * r),
      soluzione: t('corona.sol', { r, R, r2: r * r, R2: R * R, valore: piGreco(R * R - r * r) }),
    };
  }),
  generatore('G21-settore', 1430, (casuale) => {
    const n = scegli(casuale, [3, 4, 5, 6, 8, 9, 10, 12]);
    const area = casuale() < 0.5;
    // Il raggio si sceglie in modo che la parte di cerchio sia un multiplo intero di π.
    const r = scegli(casuale, daA(3, 36).filter((k) => (area ? k * k : 2 * k) % n === 0));
    const [gradi, tutto] = [360 / n, area ? r * r : 2 * r];
    return {
      testo: t(area ? 'settore' : 'arco', { gradi, r }),
      figura: figura(t('settore.fig', { gradi, r }), settore(gradi, `${r} cm`)),
      risposta: conPi(tutto / n),
      soluzione: t(area ? 'settore.sol' : 'arco.sol', { gradi, r, n, tutto: piGreco(tutto), valore: piGreco(tutto / n) }),
    };
  }),
];
