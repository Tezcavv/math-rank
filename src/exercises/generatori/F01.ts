import testi from '../../../content/it/funzioni/F01.json';
import { type Casuale, intero, scegli } from '../../domain/casuale';
import { conSegno, daA, generatore, num, risultato, testiEsercizi } from '../aiuti';
import { coordinate, figuraLarga, type Punto } from '../figure';
import { assi } from '../grafici';

const t = testiEsercizi(testi);

export const GENERATORI_F01 = [
  generatore('F01-il-punto-piu-alto', 910, (casuale) => {
    const { valori, figura, base } = temperature(casuale);
    const massimo = Math.max(...valori);
    const alto = casuale() < 0.5;
    const y = alto ? massimo : Math.min(...valori);
    return {
      testo: `${base} ${t(alto ? 'piuAlta' : 'piuBassa')}`,
      figura,
      risposta: risultato(y, { incognita: 'y' }),
      soluzione: t(alto ? 'piuAlta.sol' : 'piuBassa.sol', { y }),
    };
  }),
  generatore('F01-leggi-y', 1030, (casuale) => {
    const { valori, figura, base } = temperature(casuale);
    const x = intero(casuale, 1, 7);
    return {
      testo: `${base} ${t('leggiY', { x })}`,
      figura,
      risposta: risultato(valori[x]!, { incognita: 'y' }),
      soluzione: t('leggiY.sol', { x, y: valori[x]! }),
    };
  }),
  generatore('F01-cerca-x', 1120, (casuale) => {
    const { valori, figura, base } = temperature(casuale, true);
    const x = intero(casuale, 1, 7);
    return {
      testo: `${base} ${t('cercaX', { y: valori[x]! })}`,
      figura,
      risposta: risultato(x, { incognita: 'x' }),
      soluzione: t('cercaX.sol', { x, y: valori[x]! }),
    };
  }),
  generatore('F01-quanto-cambia', 1230, (casuale) => {
    const { valori, figura, base } = temperature(casuale);
    const coppie = daA(0, 7).flatMap((da) => daA(da + 1, 8).filter((x) => valori[x] !== valori[da]).map((x) => [da, x] as const));
    const [a, b] = scegli(casuale, coppie);
    const sale = valori[b]! > valori[a]!;
    const [alto, basso] = sale ? [valori[b]!, valori[a]!] : [valori[a]!, valori[b]!];
    return {
      testo: `${base} ${t(sale ? 'aumenta' : 'diminuisce', { a, b })}`,
      figura,
      risposta: risultato(alto - basso),
      soluzione: t('cambia.sol', { a, b, ya: valori[a]!, yb: valori[b]!, alto, basso, valore: alto - basso }),
    };
  }),
  generatore('F01-tra-due-punti', 1330, (casuale) => {
    const [x1, passo, dentro] = scegli(casuale, [[0, 4, 1], [0, 4, 3], [2, 4, 1], [2, 4, 3], [0, 5, 2], [1, 5, 3], [1, 4, 1], [3, 5, 2], [2, 3, 1], [4, 3, 2]] as const);
    const m = conSegno(casuale, 1, 4);
    const y1 = m > 0 ? intero(casuale, 1, 20 - m * passo + 1) : intero(casuale, -m * passo + 1, 20);
    const y2 = y1 + m * passo;
    const x = x1 + dentro;
    return {
      testo: t('traDue', { p: coordinate([x1, y1]), q: coordinate([x1 + passo, y2]), x }),
      risposta: risultato(y1 + m * dentro),
      soluzione: t('traDue.sol', { x1, x2: x1 + passo, passo, y1, y2, dy: y2 - y1, m, x, dentro, y1m: `${y1} ${m > 0 ? '+' : '-'} ${Math.abs(m)} \\cdot ${dentro}`, valore: y1 + m * dentro }),
    };
  }),
  generatore('F01-sopra-la-soglia', 1430, (casuale) => {
    // Sale dritto da 0 fino al massimo e poi scende dritto fino a 0.
    const [m1, m2] = [intero(casuale, 1, 4), intero(casuale, 1, 4)];
    const cima = scegli(casuale, [12, 24]);
    const [salita, discesa] = [cima / m1, cima / m2];
    const soglia = scegli(casuale, [cima / 4, cima / 3, cima / 2, (2 * cima) / 3, (3 * cima) / 4].filter((s) => Number.isInteger(s / m1) && Number.isInteger(s / m2)).concat(cima / 2));
    const [da, a] = [soglia / m1, salita + discesa - soglia / m2];
    return {
      testo: t('soglia', { luogo: scegli(casuale, t('luoghi').split(';')), salita, cima, fine: salita + discesa, soglia }),
      risposta: risultato(a - da),
      soluzione: t('soglia.sol', { salita, cima, m1, m2, discesa, soglia, da: num(da), fine: salita + discesa, prima: num(soglia / m2), a: num(a), valore: num(a - da) }),
    };
  }),
];

/** Temperature da 0 a 8 ore, unite da tratti dritti. Con sempreInSalita nessun valore si ripete. */
function temperature(casuale: Casuale, sempreInSalita = false) {
  const valori = [intero(casuale, 2, 6)];
  while (valori.length < 9) {
    const ultimo = valori.at(-1)!;
    const passo = sempreInSalita ? intero(casuale, 1, 2) : scegli(casuale, [-3, -2, -1, 1, 2, 3, 4]);
    valori.push(Math.min(20, Math.max(0, ultimo + passo)));
  }
  const punti = valori.map((y, x): Punto => [x, y]);
  return {
    valori,
    base: t(sempreInSalita ? 'baseSale' : 'base', { luogo: scegli(casuale, t('luoghi').split(';')), giorno: scegli(casuale, t('giorni').split(';')) }),
    figura: figuraLarga(t('fig', { punti: punti.map(coordinate).join(', ') }), assi({ nome: t('ore'), massimo: 8, passo: 1 }, { nome: t('gradi'), massimo: sempreInSalita ? 22 : 20, passo: 2 }, { spezzate: [punti], punti })),
  };
}
