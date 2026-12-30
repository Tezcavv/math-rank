import testi from '../../../content/it/geometria/G35.json';
import { intero, scegli } from '../../domain/casuale';
import { generatore, risultato, testiEsercizi } from '../aiuti';
import { figura, poligono, regolare, rettangolo, segmento, triangolo, verso } from '../figure';
import { comeRadicale, conRadice } from './N15';

const t = testiEsercizi(testi);

export const GENERATORI_G35 = [
  generatore('G35-quadrato-equilatero', 1640, (casuale) => {
    const l = 2 * intero(casuale, 1, 20);
    const quadrato = casuale() < 0.5;
    return {
      testo: t(quadrato ? 'quadrato' : 'equilatero', { l }),
      figura: quadrato
        ? figura(t('quadrato.fig', { l }), rettangolo(1, 1, { lati: [`${l} cm`] }), segmento([0, 0], [1, 1]))
        : figura(t('equilatero.fig', { l }), triangolo(60, 60, { lati: [`${l} cm`], angoli: ['60°', '60°', ''] }), segmento([0.5, 0], [0.5, 0.866], true)),
      risposta: comeRadicale(quadrato ? conRadice(l, 2) : conRadice(l / 2, 3)),
      soluzione: t(quadrato ? 'quadrato.sol' : 'equilatero.sol', { l, l2: l * l, doppio: 2 * l * l, meta: l / 2, m2: (l * l) / 4, d: (3 * l * l) / 4, valore: quadrato ? conRadice(l, 2) : conRadice(l / 2, 3) }),
    };
  }),
  generatore('G35-trenta-sessanta', 1740, (casuale) => {
    const k = intero(casuale, 2, 20);
    const caso = scegli(casuale, ['daIpotenusa', 'daMinore', 'daMaggiore'] as const);
    const risposte = { daIpotenusa: conRadice(k, 3), daMinore: conRadice(k, 3), daMaggiore: String(2 * k) };
    return {
      testo: t(caso, { ip: 2 * k, k, mag: conRadice(k, 3) }),
      figura: figura(t(`${caso}.fig`, { ip: 2 * k, k }), triangolo(90, 30, { angoli: ['', '30°', '60°'], retti: [0] })),
      risposta: caso === 'daMaggiore' ? risultato(2 * k) : comeRadicale(risposte[caso]),
      soluzione: t(`${caso}.sol`, { ip: 2 * k, k, mag: conRadice(k, 3), valore: risposte[caso] }),
    };
  }),
  generatore('G35-aree', 1830, (casuale) => {
    const l = 2 * intero(casuale, 1, 16);
    const esagono = casuale() < 0.5;
    const k = (l * l) / 4;
    return {
      testo: t(esagono ? 'esagono' : 'areaEquilatero', { l }),
      figura: esagono
        ? figura(t('esagono.fig', { l }), regolare(6, { lati: [`${l} cm`] }), [0, 60, 120].map((g) => segmento(verso([0, 0], g, 1), verso([0, 0], g + 180, 1), true)))
        : figura(t('equilatero.fig', { l }), triangolo(60, 60, { lati: [`${l} cm`], angoli: ['60°', '60°', ''] })),
      risposta: comeRadicale(conRadice(esagono ? 6 * k : k, 3)),
      soluzione: t(esagono ? 'esagono.sol' : 'areaEquilatero.sol', { l, h: conRadice(l / 2, 3), uno: conRadice(k, 3), valore: conRadice(esagono ? 6 * k : k, 3) }),
    };
  }),
  generatore('G35-trapezio', 1930, (casuale) => {
    const [minore, k] = [intero(casuale, 2, 12), intero(casuale, 1, 8)];
    const maggiore = minore + 2 * k;
    const area = (minore + k) * k;
    return {
      testo: t('trapezio', { maggiore, minore }),
      figura: figura(t('trapezio.fig', { maggiore, minore }), poligono([[0, 0], [2, 0], [1.4, 1.04], [0.6, 1.04]], { lati: [`${maggiore} cm`, '', `${minore} cm`], angoli: ['60°', '60°'] }), segmento([0.6, 0], [0.6, 1.04], true)),
      risposta: comeRadicale(conRadice(area, 3)),
      soluzione: t('trapezio.sol', { maggiore, minore, d: 2 * k, k, h: conRadice(k, 3), s: maggiore + minore, meta: minore + k, valore: conRadice(area, 3) }),
    };
  }),
];
