import testi from '../../../content/it/dati/D20.json';
import { intero, mescola, scegli } from '../../domain/casuale';
import { daA, generatore, num, par, risultato, testiEsercizi } from '../aiuti';
import { conMedia } from './D09';
import { totale } from './D16';

const t = testiEsercizi(testi);

export const GENERATORI_D20 = [
  generatore('D20-campo', 1130, (casuale) => {
    const dati = mescola(casuale, daA(-5, 25)).slice(0, 6);
    const [min, max] = [Math.min(...dati), Math.max(...dati)];
    return {
      testo: t('campo', { luogo: scegli(casuale, t('luoghi').split(';')), dati: dati.join('$, $') }),
      risposta: risultato(max - min),
      soluzione: t('campo.sol', { max, min: par(min), valore: max - min }),
    };
  }),
  generatore('D20-scarto-medio', 1230, (casuale) => {
    const { dati, media } = scegli(casuale, [0, 1, 2, 3].map(() => conMedia(casuale, 4, 2, 20)));
    const scarti = dati.map((d) => Math.abs(d - media));
    const somma = totale(scarti);
    return {
      testo: t('scarto', { dati: dati.join('$, $') }),
      risposta: risultato(somma / 4),
      soluzione: t('scarto.sol', { somma: dati.join(' + '), s: 4 * media, media, scarti: scarti.join('$, $'), conti: scarti.join(' + '), p: somma, valore: num(somma / 4) }),
    };
  }),
  generatore('D20-campo-e-media', 1330, (casuale) => {
    const min = intero(casuale, 3, 12);
    const altri = [min + intero(casuale, 1, 5), min + intero(casuale, 1, 5), min + intero(casuale, 1, 5)];
    const parziale = min + totale(altri);
    const campo = scegli(casuale, daA(6, 15).filter((c) => (parziale + min + c) % 5 === 0));
    const max = min + campo;
    return {
      testo: t('massimo', { dati: mescola(casuale, [min, ...altri]).join('$, $'), campo }),
      risposta: risultato((parziale + max) / 5),
      soluzione: t('massimo.sol', { min, campo, max, somma: [min, ...altri, max].join(' + '), s: parziale + max, valore: (parziale + max) / 5 }),
    };
  }),
  generatore('D20-estremi', 1430, (casuale) => {
    const [media, meta] = [intero(casuale, 12, 40), intero(casuale, 2, 10)];
    return {
      testo: t('estremi', { media, campo: 2 * meta }),
      risposta: risultato(media + meta),
      soluzione: t('estremi.sol', { media, campo: 2 * meta, tutto: 4 * media, doppio: 2 * media, meta, valore: media + meta }),
    };
  }),
];
