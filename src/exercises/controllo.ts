import { incognite, leggi, NonInterpretabile, type Espressione } from './verifica/espressione';
import { aNumero, razionale, uguali, type Razionale } from './verifica/razionale';
import { equivalenti, valuta } from './verifica/valuta';

/*
 * Controllo indipendente usato solo dai test: rilegge le formule così come le vede l'utente e le ricalcola.
 * Non sa come un esercizio è stato costruito, quindi trova anche gli errori dei generatori.
 */

export type Punto = ReadonlyMap<string, Razionale>;

const lette = new Map<string, Espressione | null>();

/** Legge una formula; null se contiene notazioni che non sono un calcolo (≈, frecce, testo...). */
export function leggiFormula(latex: string): Espressione | null {
  const nota = lette.get(latex);
  if (nota !== undefined) return nota;
  let letta: Espressione | null = null;
  try {
    letta = leggi(latex.replace(/\\left|\\right/g, '').replace(/\\\{|\[/g, '(').replace(/\\\}|\]/g, ')'));
  } catch (errore) {
    if (!(errore instanceof NonInterpretabile)) throw errore;
  }
  lette.set(latex, letta);
  return letta;
}

export const formule = (testo: string) =>
  [...testo.matchAll(/\$\$([^$]+)\$\$|\$([^$]+)\$/g)].map((trovata) => (trovata[1] ?? trovata[2]!).trim());

const esatto = (e: Espressione, punto?: Punto) => {
  const valore = valuta(e, punto);
  return valore && 'esatto' in valore ? valore.esatto : null;
};

/** Assegnazioni come "x = 3", in cui una lettera vale un numero esatto. */
export function assegnazioni(testo: string): [string, Razionale][] {
  return formule(testo).flatMap((formula) => {
    const trovata = /^([a-zA-Z]) ?= ?([^=]+)$/.exec(formula);
    const letta = trovata && leggiFormula(trovata[2]!);
    if (!letta || incognite(letta).size > 0) return [];
    const valore = esatto(letta);
    return valore ? [[trovata[1]!, valore] as [string, Razionale]] : [];
  });
}

/** Tutte le combinazioni di valori delle lettere. */
export function punti(valori: [string, Razionale][]): Punto[] {
  let risultato: Map<string, Razionale>[] = [new Map()];
  for (const nome of new Set(valori.map(([lettera]) => lettera))) {
    const possibili = valori.filter(([lettera]) => lettera === nome);
    risultato = risultato.flatMap((punto) => possibili.map(([, valore]) => new Map(punto).set(nome, valore)));
  }
  return risultato;
}

export function vera(a: Espressione, b: Espressione, punto: Punto): boolean {
  const [x, y] = [valuta(a, punto), valuta(b, punto)];
  if (!x || !y) return false;
  if ('esatto' in x && 'esatto' in y) return uguali(x.esatto, y.esatto);
  const reale = (v: typeof x) => ('esatto' in v ? aNumero(v.esatto) : v.reale);
  return Math.abs(reale(x) - reale(y)) < 1e-9;
}

function identita(a: Espressione, b: Espressione): boolean {
  if (incognite(a).size + incognite(b).size === 0) return vera(a, b, new Map());
  const prova = (p: Espressione, q: Espressione) => {
    try {
      return equivalenti(p, q);
    } catch {
      return false;
    }
  };
  return prova(a, b) || prova(b, a);
}

export type Controllo = { verificate: number; saltate: string[]; false: string[] };

/**
 * Controlla ogni catena "a = b = c": ogni uguaglianza deve essere vera sempre (identità) oppure
 * per uno dei valori noti delle lettere (equazione).
 */
export function controllaUguaglianze(testo: string, valori: [string, Razionale][] = []): Controllo {
  const controllo: Controllo = { verificate: 0, saltate: [], false: [] };
  const possibili = punti([...valori, ...assegnazioni(testo)]);
  const righe = formule(testo).flatMap((formula) =>
    formula.replace(/\\begin\{cases\}|\\end\{cases\}/g, '').split('\\\\'),
  );
  for (const riga of righe.filter((formula) => /=/.test(formula))) {
    const lati = riga.split('=').map((lato) => leggiFormula(lato));
    if (lati.includes(null)) {
      controllo.saltate.push(riga);
      continue;
    }
    const giusta = lati.slice(1).every((lato, i) => {
      const [a, b] = [lati[i]!, lato!];
      return identita(a, b) || possibili.some((punto) => vera(a, b, punto));
    });
    if (giusta) controllo.verificate++;
    else controllo.false.push(riga);
  }
  return controllo;
}

/** Verità di una disequazione, anche composta, in un punto. Null se non è definita. */
export function veraDisequazione(e: Espressione, punto: Punto): boolean | null {
  if (e.tipo === 'numero' || e.tipo === 'incognita') throw new Error('Non è una disequazione');
  if (e.tipo === 'e') return e.argomenti.every((parte) => veraDisequazione(parte, punto));
  if (e.tipo === 'o') return e.argomenti.some((parte) => veraDisequazione(parte, punto));
  const valori = e.argomenti.map((membro) => esatto(membro, punto));
  if (valori.includes(null)) return null;
  const numeri = valori.map((valore) => aNumero(valore!));
  return numeri.slice(1).every((b, i) => {
    const a = numeri[i]!;
    return { minore: a < b, 'minore-uguale': a <= b, maggiore: a > b, 'maggiore-uguale': a >= b }[
      e.tipo as 'minore'
    ];
  });
}

/** Punti fitti su cui confrontare due disequazioni. */
export const GRIGLIA = Array.from({ length: 241 }, (_, i) => razionale(i - 120, 4));
