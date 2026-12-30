import testi from '../../../content/it/geometria/G13.json';
import { intero, scegli } from '../../domain/casuale';
import { generatore, num, risultato, testiEsercizi } from '../aiuti';
import { arco, cerchio, type Elemento, figura, scritta, segmento } from '../figure';

const t = testiEsercizi(testi);

export const GENERATORI_G13 = [
  generatore('G13-raggio-diametro', 910, (casuale) => {
    const r = intero(casuale, 10, 60);
    const daRaggio = casuale() < 0.5;
    const oggetto = t(scegli(casuale, ['piatto', 'tavolo', 'ruota'] as const));
    return {
      testo: t(daRaggio ? 'diametro' : 'raggio', { oggetto, r, d: 2 * r }),
      figura: daRaggio
        ? figura(t('diametro.fig', { r }), cerchio({ raggio: `${r} cm` }))
        : figura(t('raggio.fig', { d: 2 * r }), cerchio({ diametro: `${2 * r} cm` })),
      risposta: risultato(daRaggio ? 2 * r : r),
      soluzione: t(daRaggio ? 'diametro.sol' : 'raggio.sol', { r, d: 2 * r }),
    };
  }),
  generatore('G13-circonferenza', 935, (casuale) => {
    const d = 2 * intero(casuale, 2, 50);
    const conRaggio = casuale() < 0.5;
    return {
      testo: t(conRaggio ? 'circonferenzaRaggio' : 'circonferenza', { d, r: d / 2 }),
      figura: conRaggio
        ? figura(t('diametro.fig', { r: d / 2 }), cerchio({ raggio: `${d / 2} cm` }))
        : figura(t('raggio.fig', { d }), cerchio({ diametro: `${d} cm` })),
      risposta: risultato(3.14 * d),
      soluzione: t(conRaggio ? 'circonferenzaRaggio.sol' : 'circonferenza.sol', { r: d / 2, d, valore: num(3.14 * d) }),
    };
  }),
  generatore('G13-giri', 960, (casuale) => {
    const [d, giri] = [scegli(casuale, [40, 50, 55, 60, 65, 70, 75, 80]), scegli(casuale, [10, 20, 50, 100, 200, 500])];
    const metri = (3.14 * d * giri) / 100;
    return {
      testo: t('giri', { d, giri }),
      risposta: risultato(metri),
      soluzione: t('giri.sol', { d, giri, c: num(3.14 * d), tot: num(3.14 * d * giri), valore: num(metri) }),
    };
  }),
  generatore('G13-al-contrario', 980, (casuale) => {
    const d = intero(casuale, 2, 60);
    return {
      testo: t('contrario', { c: num(3.14 * d) }),
      risposta: risultato(d),
      soluzione: t('contrario.sol', { c: num(3.14 * d), valore: d }),
    };
  }),
  generatore('G13-pista', 995, (casuale) => {
    const [l, d] = [10 * intero(casuale, 5, 12), 10 * intero(casuale, 2, 6)];
    return {
      testo: t('pista', { l, d }),
      figura: figura(t('pista.fig', { l, d }), pista(`${l} m`, `${d} m`)),
      risposta: risultato(2 * l + 3.14 * d),
      soluzione: t('pista.sol', { l, d, p: 2 * l, c: num(3.14 * d), valore: num(2 * l + 3.14 * d) }),
    };
  }),
];

function pista(lunghezza: string, larghezza: string): Elemento[] {
  return [
    segmento([0, 0], [1.6, 0]),
    segmento([0, 1], [1.6, 1]),
    arco([0, 0.5], 90, 270, 0.5),
    arco([1.6, 0.5], -90, 90, 0.5),
    segmento([0, 0], [0, 1], true),
    segmento([1.6, 0], [1.6, 1], true),
    scritta(lunghezza, [0.8, 0], [0, -1]),
    scritta(larghezza, [0, 0.5], [0.6, 0]),
  ];
}
