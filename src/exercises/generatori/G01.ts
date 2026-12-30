import testi from '../../../content/it/geometria/G01.json';
import { intero, mescola, scegli } from '../../domain/casuale';
import { generatore, risultato, testiEsercizi } from '../aiuti';
import { figura, regolare, rettangolo, sposta } from '../figure';

const t = testiEsercizi(testi);

const FIGURE: FiguraPiana[] = [
  { chiave: 'triangolo', lati: 3 },
  { chiave: 'quadrato', lati: 4 },
  { chiave: 'rettangolo', lati: 4 },
  { chiave: 'pentagono', lati: 5 },
  { chiave: 'esagono', lati: 6 },
  { chiave: 'ettagono', lati: 7 },
  { chiave: 'ottagono', lati: 8 },
];

const nome = ({ chiave }: FiguraPiana) => t(chiave as 'triangolo');

export const GENERATORI_G01 = [
  generatore('G01-lati', 520, (casuale) => {
    const [a, b] = mescola(casuale, FIGURE).slice(0, 2) as [FiguraPiana, FiguraPiana];
    const [f1, f2] = [nome(a), nome(b)];
    return {
      testo: t('lati', { f1, f2 }),
      figura: figura(t('lati.fig', { f1, f2 }), disegna(a), sposta(disegna(b), 2.6, 0)),
      risposta: risultato(a.lati + b.lati),
      soluzione: t('lati.sol', { f1, f2, a: a.lati, b: b.lati, valore: a.lati + b.lati }),
    };
  }),
  generatore('G01-vertici', 555, (casuale) => {
    const [a, b] = mescola(casuale, FIGURE).slice(0, 2) as [FiguraPiana, FiguraPiana];
    const [f1, f2] = [nome(a), nome(b)];
    return {
      testo: t('vertici', { f1, f2 }),
      figura: figura(t('vertici.fig', { f1, f2 }), disegna(a), sposta(disegna(a), 2.4, 0), sposta(disegna(b), 4.8, 0)),
      risposta: risultato(2 * a.lati + b.lati),
      soluzione: t('vertici.sol', { f1, f2, a: a.lati, b: b.lati, valore: 2 * a.lati + b.lati }),
    };
  }),
  generatore('G01-cannucce', 575, (casuale) => {
    const [lati, avanzo] = [intero(casuale, 3, 8), intero(casuale, 2, 11)];
    return {
      testo: t('cannucce', { n: lati + avanzo, avanzo }),
      risposta: risultato(lati),
      soluzione: t('cannucce.sol', { n: lati + avanzo, avanzo, valore: lati }),
    };
  }),
  generatore('G01-tagli', 640, (casuale) => {
    const f = scegli(casuale, FIGURE);
    const tagli = intero(casuale, 1, f.lati);
    return {
      testo: t(tagli === 1 ? 'taglio' : 'tagli', { f: nome(f), tagli }),
      risposta: risultato(f.lati + tagli),
      soluzione: t('tagli.sol', { f: nome(f), lati: f.lati, tagli, valore: f.lati + tagli }),
    };
  }),
];

type FiguraPiana = { chiave: string; lati: number };

function disegna({ chiave, lati }: FiguraPiana) {
  return chiave === 'rettangolo' ? sposta(rettangolo(2, 1), -1, -0.5) : regolare(lati);
}
