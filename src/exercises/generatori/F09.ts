import testi from '../../../content/it/funzioni/F09.json';
import { type Casuale, intero, scegli } from '../../domain/casuale';
import { generatore, num, risultato, testiEsercizi } from '../aiuti';
import { coordinate, figuraLarga, type Punto } from '../figure';
import { assi } from '../grafici';

const t = testiEsercizi(testi);

export const GENERATORI_F09 = [
  generatore('F09-quanto-si-risparmia', 1130, (casuale) => {
    const { q1, m1, q2, m2, pari } = tariffe(casuale);
    const x = Math.max(1, pari + scegli(casuale, [-3, -2, 2, 3, 4]));
    const [a, b] = [q1 + m1 * x, q2 + m2 * x];
    const [alto, basso] = a > b ? [a, b] : [b, a];
    return {
      testo: `${t('base', { q1, m1, q2, m2 })} ${t('risparmio', { x })}`,
      risposta: risultato(alto - basso),
      soluzione: t('risparmio.sol', { q1, m1, q2, m2, x, a, b, alto, basso, valore: alto - basso }),
    };
  }),
  generatore('F09-stesso-prezzo', 1230, (casuale) => {
    const { q1, m1, q2, m2, pari } = tariffe(casuale);
    return {
      testo: `${t('base', { q1, m1, q2, m2 })} ${t('pari')}`,
      risposta: risultato(pari),
      soluzione: t('pari.sol', { q1, m1, q2, m2, dq: q2 - q1, dm: m1 - m2, valore: pari }),
    };
  }),
  generatore('F09-dal-grafico', 1330, (casuale) => {
    // Due rette che si incontrano in un punto con coordinate intere.
    const [ripida, piana] = scegli(casuale, [[2, 1], [3, 1], [3, 2]] as const);
    const px = intero(casuale, 3, ripida === 3 ? 4 : 6);
    const py = ripida * px + intero(casuale, 0, 3);
    const x = intero(casuale, px + 1, Math.min(9, px + Math.floor((20 - py) / ripida)));
    const a = (k: number) => py + ripida * (k - px);
    const b = (k: number) => py + piana * (k - px);
    const fino = (f: (k: number) => number, m: number): Punto => (f(10) <= 20 ? [10, f(10)] : [px + (20 - py) / m, 20]);
    const luogo = scegli(casuale, t('luoghi').split(';'));
    return {
      testo: t('grafico', { luogo, x }),
      figura: figuraLarga(t('grafico.fig', { p: coordinate([px, py]), a0: num(a(0)), b0: num(b(0)) }), assi({ nome: t('ore'), massimo: 10, passo: 1 }, { nome: t('euro'), massimo: 20, passo: 2 }, { spezzate: [[[0, a(0)], fino(a, ripida)], [[0, b(0)], fino(b, piana)]], nomi: ['A', 'B'], punti: [[px, py]] })),
      risposta: risultato((ripida - piana) * (x - px)),
      soluzione: t('grafico.sol', { px, py, a0: num(a(0)), b0: num(b(0)), d0: num(b(0) - a(0)), passo: num(ripida - piana), x, dopo: x - px, valore: num((ripida - piana) * (x - px)) }),
    };
  }),
  generatore('F09-fino-a-quando', 1430, (casuale) => {
    const [m1, m2] = [intero(casuale, 5, 12), intero(casuale, 1, 3)];
    const dm = m1 - m2;
    const interi = intero(casuale, 3, 12);
    const resto = intero(casuale, 1, dm - 1);
    const q1 = intero(casuale, 0, 10);
    const q2 = q1 + dm * interi + resto;
    return {
      testo: `${t(q1 === 0 ? 'baseSenza' : 'base', { q1, m1, q2, m2 })} ${t('fino')}`,
      risposta: risultato(interi),
      soluzione: t('fino.sol', { q1, m1, q2, m2, dq: q2 - q1, dm, p: dm * interi, resto, conto: `${dm} \\cdot ${interi} = ${dm * interi}`, ca: `${q1} + ${m1} \\cdot ${interi} = ${q1 + m1 * interi}`, cb: `${q2} + ${m2} \\cdot ${interi} = ${q2 + m2 * interi}`, valore: interi }),
    };
  }),
];

/** Due tariffe: la prima ha meno di fisso e costa di più all'ora. Il prezzo è uguale dopo "pari" ore. */
function tariffe(casuale: Casuale) {
  const [m2, dm, pari, q1] = [intero(casuale, 1, 6), intero(casuale, 1, 6), intero(casuale, 4, 12), intero(casuale, 1, 12)];
  return { q1, m1: m2 + dm, q2: q1 + dm * pari, m2, pari };
}
