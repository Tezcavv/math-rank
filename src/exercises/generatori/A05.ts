import { intero, scegli, type Casuale } from '../../domain/casuale';
import { t } from '../../i18n';
import { frazioneLatex, lineare, noto, sommaLatex, termineX } from '../latex';
import type { Generatore } from '../tipi';
import { mcd, razionale } from '../verifica/razionale';

/*
 * Equazioni di primo grado. Si sceglie prima la soluzione e poi si costruisce l'equazione,
 * così i numeri restano puliti e non escono casi impossibili non voluti.
 */

/** Intero tra -massimo e massimo, escludendo quelli con valore assoluto sotto il minimo. */
const conSegno = (casuale: Casuale, minimo: number, massimo: number) =>
  intero(casuale, minimo, massimo) * scegli(casuale, [1, -1]);

const paragrafi = (...testi: string[]) => testi.join('\n\n');

const dividi = (coefficiente: number, soluzione: string) =>
  t('esercizio.A05.dividi', { coefficiente, soluzione });

/** Da ax + b = cx + d alla soluzione, dopo che parentesi e denominatori sono stati tolti. */
function risolviLineare(a: number, b: number, c: number, d: number, soluzione: string): string {
  const spostati = `${sommaLatex(termineX(a), termineX(-c))} = ${sommaLatex(noto(d), noto(-b))}`;
  const passaggio = `${termineX(a - c)} = ${d - b}`;
  const raccolta = t('esercizio.A05.raccogliX', { spostati, passaggio });
  return a - c === 1 ? raccolta : paragrafi(raccolta, dividi(a - c, soluzione));
}

const base: Generatore = {
  id: 'A05-base',
  argomento: 'A05',
  elo: 1220,
  adattoAllaSerie: true,
  crea: (casuale) => {
    const x = conSegno(casuale, 2, 12);
    const a = conSegno(casuale, 2, 9);
    const b = conSegno(casuale, 1, 20);
    const c = a * x + b;
    return {
      testo: t('esercizio.risolvi', { equazione: `${lineare(a, b)} = ${c}` }),
      risposta: { modo: 'equivalente', valore: String(x), incognita: 'x' },
      soluzione: paragrafi(
        t('esercizio.A05.portaADestra', {
          termine: b > 0 ? `+${b}` : b,
          passaggio: `${termineX(a)} = ${c - b}`,
        }),
        dividi(a, String(x)),
      ),
    };
  },
};

const dueMembri: Generatore = {
  id: 'A05-due-membri',
  argomento: 'A05',
  elo: 1300,
  adattoAllaSerie: true,
  crea: (casuale) => {
    const x = conSegno(casuale, 2, 10);
    const c = conSegno(casuale, 1, 7);
    // La differenza tra i coefficienti è almeno 2, così serve sempre l'ultima divisione.
    const a = c + scegli(casuale, [-6, -5, -4, -3, -2, 2, 3, 4, 5, 6].filter((salto) => c + salto !== 0));
    const b = conSegno(casuale, 1, 15);
    const d = (a - c) * x + b;
    return {
      testo: t('esercizio.risolvi', { equazione: `${lineare(a, b)} = ${lineare(c, d)}` }),
      risposta: { modo: 'equivalente', valore: String(x), incognita: 'x' },
      soluzione: risolviLineare(a, b, c, d, String(x)),
    };
  },
};

const soluzioneFrazionaria: Generatore = {
  id: 'A05-soluzione-frazionaria',
  argomento: 'A05',
  elo: 1350,
  adattoAllaSerie: true,
  crea: (casuale) => {
    const denominatore = intero(casuale, 2, 7);
    const numeratori = Array.from({ length: 11 }, (_, i) => i + 1).filter(
      (n) => mcd(BigInt(n), BigInt(denominatore)) === 1n,
    );
    const numeratore = scegli(casuale, numeratori) * scegli(casuale, [1, -1]);
    // Con un fattore maggiore di 1 la frazione che si ottiene va ancora ridotta.
    const fattore = scegli(casuale, [1, 2, 3, -1, -2]);
    const a = denominatore * fattore;
    const b = conSegno(casuale, 1, 12);
    const c = numeratore * fattore + b;
    const x = frazioneLatex(razionale(numeratore, denominatore));
    return {
      testo: t('esercizio.risolviFrazione', { equazione: `${lineare(a, b)} = ${c}` }),
      risposta: { modo: 'forma', forma: 'frazione-ridotta', valore: x, incognita: 'x' },
      soluzione: paragrafi(
        t('esercizio.A05.portaADestra', {
          termine: b > 0 ? `+${b}` : b,
          passaggio: `${termineX(a)} = ${c - b}`,
        }),
        dividi(a, x),
      ),
    };
  },
};

const parentesi: Generatore = {
  id: 'A05-parentesi',
  argomento: 'A05',
  elo: 1400,
  adattoAllaSerie: true,
  crea: (casuale) => {
    const x = conSegno(casuale, 2, 9);
    const c = conSegno(casuale, 2, 5);
    const a = scegli(casuale, [2, 3, 4, 5, 6, 7].filter((valore) => Math.abs(valore - c) >= 2));
    const b = conSegno(casuale, 1, 6);
    const d = conSegno(casuale, 1, 6);
    // a(x+b) = c(x+d) + e
    const e = a * (x + b) - c * (x + d);
    const destra = sommaLatex(`${c}(${lineare(1, d)})`, noto(e));
    const passaggio = `${lineare(a, a * b)} = ${sommaLatex(termineX(c), noto(c * d), noto(e))}`;
    return {
      testo: t('esercizio.risolvi', { equazione: `${a}(${lineare(1, b)}) = ${destra}` }),
      risposta: { modo: 'equivalente', valore: String(x), incognita: 'x' },
      soluzione: paragrafi(
        t('esercizio.A05.togliParentesi', { passaggio }),
        ...(e === 0
          ? []
          : [t('esercizio.A05.sommaNumeri', { passaggio: `${lineare(a, a * b)} = ${lineare(c, c * d + e)}` })]),
        risolviLineare(a, a * b, c, c * d + e, String(x)),
      ),
    };
  },
};

const quanteSoluzioni: Generatore = {
  id: 'A05-quante-soluzioni',
  argomento: 'A05',
  elo: 1420,
  adattoAllaSerie: false,
  crea: (casuale) => {
    const caso = intero(casuale, 0, 2);
    const a = intero(casuale, 2, 9);
    const b = conSegno(casuale, 1, 9);
    // Per avere una sola soluzione, a destra il coefficiente di x è diverso.
    const x = conSegno(casuale, 1, 6);
    const c = caso === 0 ? a + scegli(casuale, [-1, 1]) : a;
    const d = [(a - c) * x + a * b, a * b + conSegno(casuale, 1, 9), a * b][caso]!;
    const passaggio = caso === 0 ? `${termineX(a - c)} = ${d - a * b}` : `${a * b} = ${d}`;
    const spiegazione = (['casoUna', 'casoNessuna', 'casoInfinite'] as const)[caso]!;
    return {
      testo: t('esercizio.quanteSoluzioni', { equazione: `${a}(${lineare(1, b)}) = ${lineare(c, d)}` }),
      risposta: {
        modo: 'scelta',
        opzioni: [
          t('esercizio.soluzione.unaSola'),
          t('esercizio.soluzione.nessuna'),
          t('esercizio.soluzione.infinite'),
        ],
        corretta: caso,
      },
      soluzione: paragrafi(
        t('esercizio.A05.togliParentesi', { passaggio: `${lineare(a, a * b)} = ${lineare(c, d)}` }),
        t(`esercizio.A05.${spiegazione}`, { passaggio, soluzione: x }),
      ),
    };
  },
};

const denominatori: Generatore = {
  id: 'A05-denominatori',
  argomento: 'A05',
  elo: 1470,
  adattoAllaSerie: true,
  crea: (casuale) => {
    const [m, n] = scegli(casuale, [[2, 3], [2, 5], [3, 4], [3, 5], [4, 6], [2, 4], [3, 6], [5, 4]] as const);
    const mcm = (m * n) / Number(mcd(BigInt(m), BigInt(n)));
    const x = conSegno(casuale, 2, 9);
    // (x+a)/m = p e (x+b)/n = q, con p e q interi.
    const termineNoto = (denominatore: number) =>
      scegli(casuale, [-3, -2, -1, 1, 2, 3, 4].map((v) => denominatore * v - x).filter((v) => v !== 0));
    const a = termineNoto(m);
    const b = termineNoto(n);
    const c = (x + a) / m + (x + b) / n;
    const [f, g] = [mcm / m, mcm / n];
    const senzaParentesi = `${sommaLatex(termineX(f), noto(f * a), termineX(g), noto(g * b))} = ${mcm * c}`;
    const conParentesi = (fattore: number, valore: number) =>
      fattore === 1 ? lineare(1, valore) : `${fattore}(${lineare(1, valore)})`;
    return {
      testo: t('esercizio.risolvi', {
        equazione: `\\frac{${lineare(1, a)}}{${m}}+\\frac{${lineare(1, b)}}{${n}} = ${c}`,
      }),
      risposta: { modo: 'equivalente', valore: String(x), incognita: 'x' },
      soluzione: paragrafi(
        t('esercizio.A05.denominatori', {
          mcm,
          passaggio: `${sommaLatex(conParentesi(f, a), conParentesi(g, b))} = ${mcm * c}`,
        }),
        t('esercizio.A05.togliParentesi', { passaggio: senzaParentesi }),
        t('esercizio.A05.riduci', { passaggio: `${termineX(f + g)} = ${(f + g) * x}` }),
        dividi(f + g, String(x)),
      ),
    };
  },
};

export const GENERATORI_A05 = [
  base,
  dueMembri,
  soluzioneFrazionaria,
  parentesi,
  quanteSoluzioni,
  denominatori,
];
