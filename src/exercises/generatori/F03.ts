import testi from '../../../content/it/funzioni/F03.json';
import { type Casuale, intero, scegli } from '../../domain/casuale';
import { daA, generatore, num, risultato, testiEsercizi } from '../aiuti';
import { coordinate, figuraLarga, type Punto } from '../figure';
import { assi } from '../grafici';

const t = testiEsercizi(testi);

/** Velocità, ore e sosta di un viaggio in due tratti, con velocità media al massimo con un decimale. */
const MEDIE = [40, 50, 60, 70, 80].flatMap((v1) =>
  [1, 2, 3].flatMap((t1) =>
    [1, 2].flatMap((sosta) =>
      [1, 2, 3].flatMap((t2) =>
        [40, 50, 60, 70, 80].filter((v2) => v1 !== v2 && (v1 * t1 + v2 * t2) % (t1 + sosta + t2) === 0).map((v2) => [v1, t1, sosta, t2, v2] as const),
      ),
    ),
  ),
);

/** Velocità del primo, ritardo del secondo, ore per raggiungerlo e velocità del secondo, tutte intere. */
const INCONTRI = daA(6, 20).flatMap((lento) =>
  daA(1, 3).flatMap((ritardo) => daA(2, 4).filter((tempo) => (lento * ritardo) % tempo === 0).map((tempo) => [lento, ritardo, tempo, lento + (lento * ritardo) / tempo] as const)),
);

export const GENERATORI_F03 = [
  generatore('F03-quanto-lontano', 920, (casuale) => {
    const v = viaggio(casuale);
    return {
      testo: `${v.base} ${t('lontano')}`,
      figura: v.figura,
      risposta: risultato(v.km, { incognita: 'y' }),
      soluzione: t('lontano.sol', { km: v.km }),
    };
  }),
  generatore('F03-quanto-dura-la-sosta', 1040, (casuale) => {
    const v = viaggio(casuale);
    return {
      testo: `${v.base} ${t('sosta')}`,
      figura: v.figura,
      risposta: risultato(v.t2 - v.t1),
      soluzione: t('sosta.sol', { t1: v.t1, t2: v.t2, valore: v.t2 - v.t1 }),
    };
  }),
  generatore('F03-quale-racconto', 1060, (casuale) => {
    const caso = intero(casuale, 0, 3) as 0 | 1 | 2 | 3;
    const [a, b] = [intero(casuale, 2, 4), intero(casuale, 5, 7)];
    const [bassa, alta] = [intero(casuale, 2, 4), intero(casuale, 7, 9)];
    const forme: Punto[][] = [
      [[0, 0], [a, alta], [b, alta], [10, 0]],
      [[0, alta], [a, bassa], [b, bassa], [10, 0]],
      [[0, 0], [b, bassa], [10, alta]],
      [[0, 0], [a, alta], [10, alta]],
    ];
    return {
      testo: t('racconto', { luogo: scegli(casuale, t('luoghi').split(';')), mezzo: scegli(casuale, t('mezzi').split(';')) }),
      figura: figuraLarga(t('racconto.fig', { punti: forme[caso]!.map(coordinate).join(', ') }), assi({ nome: t('minuti'), massimo: 10, passo: 2 }, { nome: 'km', massimo: 10, passo: 2 }, { spezzate: [forme[caso]!] })),
      risposta: { modo: 'scelta', opzioni: [t('storia.0'), t('storia.1'), t('storia.2'), t('storia.3')], corretta: caso },
      soluzione: t(`racconto.sol.${caso}`),
    };
  }, false),
  generatore('F03-tutta-la-strada', 1130, (casuale) => {
    const v = viaggio(casuale);
    return {
      testo: `${v.base} ${t('strada')}`,
      figura: v.figura,
      risposta: risultato(2 * v.km),
      soluzione: t('strada.sol', { km: v.km, valore: 2 * v.km }),
    };
  }),
  generatore('F03-velocita-di-un-tratto', 1230, (casuale) => {
    const v = viaggio(casuale);
    const ritorno = casuale() < 0.5;
    const ore = ritorno ? v.t3 - v.t2 : v.t1;
    return {
      testo: `${v.base} ${t(ritorno ? 'velocitaRitorno' : 'velocitaAndata')}`,
      figura: v.figura,
      risposta: risultato(v.km / ore),
      soluzione: t(ritorno ? 'ritorno.sol' : 'andata.sol', { km: v.km, t2: v.t2, t3: v.t3, ore, valore: num(v.km / ore) }),
    };
  }),
  generatore('F03-velocita-media', 1330, (casuale) => {
    const [v1, t1, sosta, t2, v2] = scegli(casuale, MEDIE);
    const [a, b, ore] = [v1 * t1, v2 * t2, t1 + sosta + t2];
    return {
      testo: t(sosta === 1 ? 'mediaUna' : 'media', { chi: scegli(casuale, t('chi').split(';')), a, t1, sosta, b, t2 }),
      risposta: risultato((a + b) / ore),
      soluzione: t('media.sol', { a, b, km: a + b, t1, sosta, t2, ore, valore: num((a + b) / ore) }),
    };
  }),
  generatore('F03-incontro', 1430, (casuale) => {
    const [lento, ritardo, tempo, veloce] = scegli(casuale, INCONTRI);
    const vantaggio = lento * ritardo;
    return {
      testo: t(ritardo === 1 ? 'incontroUna' : 'incontro', { lento, ritardo, veloce }),
      risposta: risultato(veloce * tempo),
      soluzione: t('incontro.sol', { lento, ritardo, veloce, vantaggio, d: veloce - lento, tempo, valore: veloce * tempo }),
    };
  }),
];

/** Andata, sosta e ritorno a casa, con velocità intere o con un decimale semplice. */
function viaggio(casuale: Casuale) {
  const [t1, sosta, ritorno] = [intero(casuale, 1, 3), intero(casuale, 1, 3), intero(casuale, 1, 3)];
  const km = scegli(casuale, [6, 12, 18]);
  const [t2, t3] = [t1 + sosta, t1 + sosta + ritorno];
  return {
    t1, t2, t3, km,
    base: t('base', { luogo: scegli(casuale, t('luoghi').split(';')), mezzo: scegli(casuale, t('mezzi').split(';')) }),
    figura: figuraLarga(t('fig', { t1, t2, t3, km }), assi({ nome: t('ore'), massimo: 9, passo: 1 }, { nome: 'km', massimo: 20, passo: 2 }, { spezzate: [[[0, 0], [t1, km], [t2, km], [t3, 0]]] })),
  };
}
