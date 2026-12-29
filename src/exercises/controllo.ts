import { incognite, leggi, NonInterpretabile, type Espressione } from './verifica/espressione';
import { aNumero, razionale, uguali, type Razionale } from './verifica/razionale';
import { equivalenti, valuta } from './verifica/valuta';

/*
 * Controllo indipendente usato solo dai test: rilegge le formule così come le vede l'utente e le ricalcola.
 * Non sa come un esercizio è stato costruito, quindi trova anche gli errori dei generatori.
 */

/** Valore delle lettere. È un'espressione e non un numero, così può essere anche irrazionale: 1+√3. */
export type Punto = ReadonlyMap<string, Espressione>;
export type Assegnazione = [lettera: string, valore: Espressione];

const lette = new Map<string, Espressione | null>();

/** Legge una formula; null se contiene notazioni che non sono un calcolo (≈, frecce, testo...). */
export function leggiFormula(latex: string): Espressione | null {
  const nota = lette.get(latex);
  if (nota !== undefined) return nota;
  let letta: Espressione | null = null;
  try {
    const conTonde = latex
      .replace(/\\left|\\right/g, '')
      // Le quadre dell'indice di una radice non sono parentesi.
      .replace(/\\sqrt\[(\d+)\]/g, '\\sqrt@$1@')
      .replace(/\\\{|\[/g, '(')
      .replace(/\\\}|\]/g, ')')
      .replace(/@(\d+)@/g, '[$1]');
    letta = leggi(conTonde);
  } catch (errore) {
    if (!(errore instanceof NonInterpretabile)) throw errore;
  }
  lette.set(latex, letta);
  return letta;
}

export const formule = (testo: string) =>
  [...testo.matchAll(/\$\$([^$]+)\$\$|\$([^$]+)\$/g)].map((trovata) => (trovata[1] ?? trovata[2]!).trim());

/** Mette i valori al posto delle lettere. */
function sostituisci(e: Espressione, punto: Punto): Espressione {
  if (e.tipo === 'numero') return e;
  if (e.tipo === 'incognita') return punto.get(e.nome) ?? e;
  return { tipo: e.tipo, argomenti: e.argomenti.map((argomento) => sostituisci(argomento, punto)) };
}

export function comeEspressione({ n, d }: Razionale): Espressione {
  const numero = (valore: bigint): Espressione => ({ tipo: 'numero', testo: String(valore) });
  const frazione: Espressione = { tipo: 'quoziente', argomenti: [numero(n < 0n ? -n : n), numero(d)] };
  return n < 0n ? { tipo: 'opposto', argomenti: [frazione] } : frazione;
}

/** Assegnazioni come "x = 3", in cui una lettera vale un numero. */
export function assegnazioni(testo: string): Assegnazione[] {
  return formule(testo).flatMap((formula) => {
    const trovata = /^([a-zA-Z]) ?= ?([^=]+)$/.exec(formula);
    const letta = trovata && leggiFormula(trovata[2]!);
    if (!letta || incognite(letta).size > 0) return [];
    return [[trovata[1]!, letta] as Assegnazione];
  });
}

/** Tutte le combinazioni di valori delle lettere. */
export function punti(valori: Assegnazione[]): Punto[] {
  let risultato: Map<string, Espressione>[] = [new Map()];
  for (const nome of new Set(valori.map(([lettera]) => lettera))) {
    const possibili = valori.filter(([lettera]) => lettera === nome);
    risultato = risultato.flatMap((punto) => possibili.map(([, valore]) => new Map(punto).set(nome, valore)));
  }
  return risultato;
}

export function vera(a: Espressione, b: Espressione, punto: Punto): boolean {
  const [x, y] = [valuta(sostituisci(a, punto)), valuta(sostituisci(b, punto))];
  if (!x || !y) return false;
  if ('esatto' in x && 'esatto' in y) return uguali(x.esatto, y.esatto);
  const reale = (v: typeof x) => ('esatto' in v ? aNumero(v.esatto) : v.reale);
  const [p, q] = [reale(x), reale(y)];
  // Tolleranza relativa: 3^(-19) e 3^(-20) sono piccoli, ma diversi.
  return Math.abs(p - q) <= Math.max(1e-13, 1e-9 * Math.max(Math.abs(p), Math.abs(q)));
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
export function controllaUguaglianze(testo: string, valori: Assegnazione[] = []): Controllo {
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
export function veraDisequazione(e: Espressione, punto: ReadonlyMap<string, Razionale>): boolean | null {
  if (e.tipo === 'numero' || e.tipo === 'incognita') throw new Error('Non è una disequazione');
  if (e.tipo === 'e') return e.argomenti.every((parte) => veraDisequazione(parte, punto));
  if (e.tipo === 'o') return e.argomenti.some((parte) => veraDisequazione(parte, punto));
  const numeri = e.argomenti.map((membro) => {
    const valore = valuta(membro, punto);
    return valore && 'esatto' in valore ? aNumero(valore.esatto) : NaN;
  });
  if (numeri.some(Number.isNaN)) return null;
  return numeri.slice(1).every((b, i) => {
    const a = numeri[i]!;
    return { minore: a < b, 'minore-uguale': a <= b, maggiore: a > b, 'maggiore-uguale': a >= b }[
      e.tipo as 'minore'
    ];
  });
}

/** Punti su cui confrontare due disequazioni: interi da -40 a 40, più i quarti tra -10 e 10. */
export const GRIGLIA = Array.from({ length: 321 }, (_, i) => razionale(i - 160, 4)).filter(
  (x) => x.d === 1n || Math.abs(aNumero(x)) < 10,
);

const esitiNoti = new Map<string, boolean[] | null>();

/** Dove è vera una disequazione, punto per punto della griglia. Il risultato si ricorda: è la parte lenta dei test. */
export function esitiSuGriglia(latex: string, incognita: string): boolean[] | null {
  const chiave = `${incognita}|${latex}`;
  const noti = esitiNoti.get(chiave);
  if (noti !== undefined) return noti;
  const letta = leggiFormula(latex);
  const esiti = letta && GRIGLIA.map((x) => veraDisequazione(letta, new Map([[incognita, x]])) ?? false);
  esitiNoti.set(chiave, esiti);
  return esiti;
}
