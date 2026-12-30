import testi from '../../../content/it/geometria/G24.json';
import { intero } from '../../domain/casuale';
import { conPi, generatore, risultato, testiEsercizi } from '../aiuti';
import { cilindro, figura, parallelepipedo, prismaTriangolare } from '../figure';

const t = testiEsercizi(testi);

export const GENERATORI_G24 = [
  generatore('G24-superficie', 1140, (casuale) => {
    const [a, b, c] = [intero(casuale, 4, 20), intero(casuale, 3, 12), intero(casuale, 2, 12)];
    return {
      testo: t('superficie', { a, b, c }),
      figura: figura(t('scatola.fig', { a, b, c }), parallelepipedo(a, b, c, [`${a} cm`, `${b} cm`, `${c} cm`])),
      risposta: risultato(2 * (a * b + a * c + b * c)),
      soluzione: t('superficie.sol', { a, b, c, ab: a * b, ac: a * c, bc: b * c, s: a * b + a * c + b * c, valore: 2 * (a * b + a * c + b * c) }),
    };
  }),
  generatore('G24-prisma', 1230, (casuale) => {
    const [a, b, h] = [2 * intero(casuale, 2, 8), intero(casuale, 3, 12), intero(casuale, 5, 20)];
    return {
      testo: t('prisma', { a, b, h }),
      figura: figura(t('prisma.fig', { a, b, h }), prismaTriangolare([`${a} cm`, `${b} cm`, `${h} cm`])),
      risposta: risultato(((a * b) / 2) * h),
      soluzione: t('prisma.sol', { a, b, h, base: (a * b) / 2, valore: ((a * b) / 2) * h }),
    };
  }),
  generatore('G24-cilindro', 1330, (casuale) => {
    const [r, h] = [intero(casuale, 2, 10), intero(casuale, 3, 20)];
    const inverso = casuale() < 0.4;
    if (inverso) return { testo: t('altezza', { v: r * r * h, r }), risposta: risultato(h), soluzione: t('altezza.sol', { v: r * r * h, r, base: r * r, valore: h }) };
    return {
      testo: t('cilindro', { r, h }),
      figura: figura(t('cilindro.fig', { r, h }), cilindro(`${r} cm`, `${h} cm`)),
      risposta: conPi(r * r * h),
      soluzione: t('cilindro.sol', { r, h, base: r * r, valore: r * r * h }),
    };
  }),
  generatore('G24-superficie-cilindro', 1440, (casuale) => {
    const [r, h] = [intero(casuale, 2, 10), intero(casuale, 3, 20)];
    return {
      testo: t('totale', { r, h }),
      figura: figura(t('cilindro.fig', { r, h }), cilindro(`${r} cm`, `${h} cm`)),
      risposta: conPi(2 * r * (r + h)),
      soluzione: t('totale.sol', { r, h, basi: 2 * r * r, c: 2 * r, lat: 2 * r * h, valore: 2 * r * (r + h) }),
    };
  }),
];
