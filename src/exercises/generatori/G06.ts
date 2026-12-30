import testi from '../../../content/it/geometria/G06.json';
import { type Casuale, intero, mescola, scegli } from '../../domain/casuale';
import { daA, generatore, risultato, testiEsercizi } from '../aiuti';
import { figura, poligono, type Punto, regolare, rettangolo } from '../figure';

const t = testiEsercizi(testi);

export const GENERATORI_G06 = [
  generatore('G06-rettangolo', 715, (casuale) => {
    const [b, h] = latiDiversi(casuale, 5, 40);
    return {
      testo: t('rettangolo', { b, h }),
      figura: figura(t('rettangolo.fig', { b, h }), rettangolo(b, h, { lati: [`${b} cm`, `${h} cm`] })),
      risposta: risultato(2 * (b + h)),
      soluzione: t('rettangolo.sol', { b, h, s: b + h, valore: 2 * (b + h) }),
    };
  }),
  generatore('G06-lati-uguali', 740, (casuale) => {
    const f = scegli(casuale, [[3, 'triangolo'], [4, 'quadrato'], [5, 'pentagono'], [6, 'esagono'], [8, 'ottagono']] as const);
    const l = intero(casuale, 4, 30);
    const nome = t(f[1]);
    const diretto = casuale() < 0.4;
    return {
      testo: t(diretto ? 'regolare' : 'latoRegolare', { nome, l, p: f[0] * l }),
      figura: figura(t('regolare.fig', { nome, n: f[0] }), regolare(f[0], diretto ? { lati: [`${l} cm`] } : { lati: ['?'] })),
      risposta: risultato(diretto ? f[0] * l : l),
      soluzione: t(diretto ? 'regolare.sol' : 'latoRegolare.sol', { n: f[0], l, p: f[0] * l }),
    };
  }),
  generatore('G06-lato-mancante', 770, (casuale) => {
    const [b, h] = latiDiversi(casuale, 5, 40);
    return {
      testo: t('manca', { p: 2 * (b + h), b }),
      figura: figura(t('manca.fig', { b }), rettangolo(b, h, { lati: [`${b} m`, '?'] })),
      risposta: risultato(h),
      soluzione: t('manca.sol', { p: 2 * (b + h), s: b + h, b, valore: h }),
    };
  }),
  generatore('G06-recinto', 795, (casuale) => {
    const [b, h] = latiDiversi(casuale, 8, 40);
    const c = intero(casuale, 2, 5);
    return {
      testo: t('recinto', { b, h, c }),
      risposta: risultato(2 * (b + h) - c),
      soluzione: t('recinto.sol', { b, h, c, p: 2 * (b + h), valore: 2 * (b + h) - c }),
    };
  }),
  generatore('G06-figura-a-elle', 850, (casuale) => {
    // Il perimetro di una L è quello del rettangolo che la contiene.
    const [b, h] = latiDiversi(casuale, 8, 25);
    const [c, k] = [intero(casuale, 2, b - 4), intero(casuale, 2, h - 4)];
    const forma: Punto[] = [[0, 0], [1.6, 0], [1.6, 0.5], [0.7, 0.5], [0.7, 1.2], [0, 1.2]];
    return {
      testo: t('elle', { b, h, c, k }),
      figura: figura(t('elle.fig', { b, h, c, k }), poligono(forma, { lati: [`${b} cm`, '', `${c} cm`, `${k} cm`, '', `${h} cm`] })),
      risposta: risultato(2 * (b + h)),
      soluzione: t('elle.sol', { b, h, s: b + h, valore: 2 * (b + h) }),
    };
  }),
];

function latiDiversi(casuale: Casuale, minimo: number, massimo: number): [number, number] {
  const [a, b] = mescola(casuale, daA(minimo, massimo)) as [number, number];
  return [Math.max(a, b), Math.min(a, b)];
}
