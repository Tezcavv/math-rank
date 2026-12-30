import testi from '../../../content/it/dati/D05.json';
import { type Casuale, mescola, scegli } from '../../domain/casuale';
import { daA, generatore, risultato, testiEsercizi } from '../aiuti';
import { figuraLarga } from '../figure';
import { barre } from '../grafici';
import { elenco, raccolta } from './D02';

const t = testiEsercizi(testi);

export const GENERATORI_D05 = [
  generatore('D05-somma', 620, (casuale) => {
    const { nomi, valori, ...dati } = grafico(casuale);
    const [a, b] = valori as [number, number];
    return {
      testo: `${dati.testo} ${t('somma', { x: nomi[0]!, y: nomi[1]! })}`,
      figura: dati.figura,
      risposta: risultato(a + b),
      soluzione: t('somma.sol', { x: nomi[0]!, y: nomi[1]!, a, b, valore: a + b }),
    };
  }),
  generatore('D05-differenza', 640, (casuale) => {
    const { nomi, valori, ...dati } = grafico(casuale);
    const ordine = [0, 1, 2, 3].toSorted((i, j) => valori[j]! - valori[i]!);
    const [alta, bassa] = [ordine[0]!, ordine[3]!];
    const [a, b] = [valori[alta]!, valori[bassa]!];
    return {
      testo: `${dati.testo} ${t('differenza')}`,
      figura: dati.figura,
      risposta: risultato(a - b),
      soluzione: t('differenza.sol', { x: nomi[alta]!, y: nomi[bassa]!, a, b, valore: a - b }),
    };
  }),
  generatore('D05-totale', 670, (casuale) => {
    const { valori, ...dati } = grafico(casuale);
    const [a, b, c, d] = valori as [number, number, number, number];
    return {
      testo: `${dati.testo} ${t('totale')}`,
      figura: dati.figura,
      risposta: risultato(a + b + c + d),
      soluzione: t('totale.sol', { a, b, c, d, p: a + b, q: c + d, valore: a + b + c + d }),
    };
  }),
  generatore('D05-pareggiare', 720, (casuale) => {
    const { nomi, valori, ...dati } = grafico(casuale);
    const alta = Math.max(...valori);
    const [a, b, c, d] = valori as [number, number, number, number];
    const n = a + b + c + d;
    return {
      testo: `${dati.testo} ${t('pari', { x: nomi[0]!, y: nomi[3]! })}`,
      figura: dati.figura,
      risposta: risultato(4 * alta - n),
      soluzione: t('pari.sol', { alta, a: alta - a, b: alta - b, c: alta - c, d: alta - d, valore: 4 * alta - n }),
    };
  }),
];

/** Grafico a barre con quattro valori tutti diversi, sulle linee della scala. */
function grafico(casuale: Casuale) {
  const { cosa, nomi } = raccolta(casuale, 4);
  const passo = scegli(casuale, [1, 2, 5]);
  const valori = mescola(casuale, daA(1, 7)).slice(0, 4).map((v) => v * passo);
  return {
    nomi,
    valori,
    testo: t('base', { cosa, nomi: `${nomi.slice(0, 3).join(', ')} e ${nomi[3]!}` }),
    figura: figuraLarga(t('fig', { dati: elenco(nomi, valori) }), barre(nomi, valori, passo)),
  };
}
