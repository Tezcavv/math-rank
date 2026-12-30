import testi from '../../../content/it/geometria/G22.json';
import { intero, scegli } from '../../domain/casuale';
import { generatore, num, risultato, testiEsercizi } from '../aiuti';
import { figura, sposta, triangolo } from '../figure';

const t = testiEsercizi(testi);

export const GENERATORI_G22 = [
  generatore('G22-scala', 1140, (casuale) => {
    const [scala, cm] = [scegli(casuale, [50, 100, 200, 500, 1000, 2000]), intero(casuale, 2, 25)];
    const metri = (scala * cm) / 100;
    if (casuale() < 0.5) return { testo: t('scala', { scala: num(scala), cm }), risposta: risultato(metri), soluzione: t('scala.sol', { scala: num(scala), cm, tot: num(scala * cm), valore: num(metri) }) };
    return { testo: t('scalaContrario', { scala: num(scala), m: num(metri) }), risposta: risultato(cm), soluzione: t('scalaContrario.sol', { scala: num(scala), m: num(metri), tot: num(scala * cm), valore: cm }) };
  }),
  generatore('G22-triangoli', 1240, (casuale) => {
    const [a, b, p, q] = [intero(casuale, 2, 9), intero(casuale, 3, 12), intero(casuale, 1, 4), intero(casuale, 3, 9)];
    const [x, y] = [a * p, a * q];
    return {
      testo: t('simili', { x, y, l: b * p }),
      figura: figura(t('simili.fig', { x, y, l: b * p }), sposta(triangolo(65, 45, { lati: [`${x} cm`, '', `${b * p} cm`] }), 0, 0, 0.6), sposta(triangolo(65, 45, { lati: [`${y} cm`, '', '?'] }), 1.15, 0)),
      risposta: risultato(b * q),
      soluzione: t('simili.sol', { x, y, l: b * p, valore: b * q }),
    };
  }),
  generatore('G22-ombra', 1330, (casuale) => {
    const [palo, k, ombra] = [scegli(casuale, [1, 1.5, 2, 2.5]), intero(casuale, 3, 12), scegli(casuale, [0.8, 1.2, 1.5, 2, 2.4, 3])];
    return {
      testo: t('ombra', { palo: num(palo), ombra: num(ombra), lunga: num(ombra * k), cosa: t(scegli(casuale, ['albero', 'torre', 'lampione'] as const)) }),
      risposta: risultato(palo * k),
      soluzione: t('ombra.sol', { palo: num(palo), ombra: num(ombra), lunga: num(ombra * k), k, valore: num(palo * k) }),
    };
  }),
  generatore('G22-aree', 1440, (casuale) => {
    const [k, a] = [intero(casuale, 2, 6), intero(casuale, 3, 30)];
    if (casuale() < 0.5) return { testo: t('aree', { k, a }), risposta: risultato(k * k * a), soluzione: t('aree.sol', { k, a, k2: k * k, valore: k * k * a }) };
    const p = intero(casuale, 10, 40);
    return { testo: t('areePerimetro', { a, grande: k * k * a, p }), risposta: risultato(k * p), soluzione: t('areePerimetro.sol', { a, grande: k * k * a, k2: k * k, k, p, valore: k * p }) };
  }),
];
