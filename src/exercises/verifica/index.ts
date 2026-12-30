import { stesseSoluzioni } from './disequazione';
import { incognite, leggi, PI_GRECO, NonInterpretabile, type Espressione, type MotivoIlleggibile } from './espressione';
import { haForma, type Forma } from './forme';
import { aNumero, daDecimale, opposto, razionale, somma, type Razionale } from './razionale';
import { equivalenti, valuta } from './valuta';

export type { Forma, MotivoIlleggibile };

/** Che cosa accetta un esercizio. Le soluzioni sono in LaTeX, con la virgola scritta {,}. */
export type RispostaAttesa =
  /** percentuale: si accetta anche "20%" oltre a "20". */
  | { modo: 'equivalente'; valore: string; incognita?: string; percentuale?: true }
  | { modo: 'forma'; valore: string; forma: Forma; incognita?: string; percentuale?: true }
  /** Qui valore e tolleranza sono numeri con il punto, per esempio 1.41 e 0.01. */
  | { modo: 'approssimata'; valore: string; tolleranza: string; incognita?: string }
  | { modo: 'insieme'; valori: string[]; incognita?: string }
  /** Due valori in ordine, per esempio le soluzioni di un sistema. */
  | { modo: 'coppia'; valori: [string, string]; incognite: [string, string] }
  | { modo: 'disequazione'; soluzione: string; incognita: string }
  | { modo: 'scelta'; opzioni: string[]; corretta: number };

export type EsitoVerifica =
  | { esito: 'corretta' | 'errata' | 'forma-sbagliata' }
  | { esito: 'non-interpretabile'; motivo: MotivoIlleggibile };

/**
 * Verifica una risposta scritta in LaTeX; per la scelta multipla, l'indice dell'opzione.
 * Con "incognita" si accetta sia "3" sia "x = 3".
 */
export function verifica(attesa: RispostaAttesa, risposta: string): EsitoVerifica {
  // "2^12" senza graffe si vede come 2¹2: chi lo scrive intendeva quasi certamente 2 alla 12.
  if (attesa.modo !== 'scelta' && /\^\s*\d\s*\d/.test(risposta)) {
    return { esito: 'non-interpretabile', motivo: 'illeggibile' };
  }
  try {
    return confronta(attesa, risposta);
  } catch (errore) {
    if (errore instanceof NonInterpretabile) return { esito: 'non-interpretabile', motivo: errore.motivo };
    throw errore;
  }
}

/** Vero se la risposta finisce con un esponente, che può avere più cifre. */
export const chiedeEsponente = (attesa: RispostaAttesa) =>
  attesa.modo === 'forma' && (attesa.forma.tipo === 'potenza' || attesa.forma.tipo === 'scientifica');

function confronta(attesa: RispostaAttesa, risposta: string): EsitoVerifica {
  const esito = (corretta: boolean): EsitoVerifica => ({ esito: corretta ? 'corretta' : 'errata' });

  switch (attesa.modo) {
    case 'scelta': {
      if (risposta === '') throw new NonInterpretabile('vuota');
      return esito(risposta === String(attesa.corretta));
    }
    case 'equivalente':
      return esito(equivalenti(leggiValore(senzaPercento(attesa, risposta), attesa.incognita), leggi(attesa.valore)));
    case 'forma': {
      const data = leggiValore(senzaPercento(attesa, risposta), attesa.incognita);
      if (attesa.forma.tipo === 'pi-greco' && approssimaPi(data, leggi(attesa.valore))) return { esito: 'forma-sbagliata' };
      if (!equivalenti(data, leggi(attesa.valore))) return esito(false);
      return haForma(data, attesa.forma) ? esito(true) : { esito: 'forma-sbagliata' };
    }
    case 'approssimata': {
      const data = leggiValore(risposta, attesa.incognita);
      if (!entroTolleranza(data, attesa.valore, attesa.tolleranza)) return esito(false);
      // √30 ha il valore giusto, ma si chiedeva di approssimarlo.
      return haForma(data, { tipo: 'numero' }) ? esito(true) : { esito: 'forma-sbagliata' };
    }
    case 'coppia': {
      const date = leggiCoppia(risposta, attesa.incognite);
      return esito(date.every((data, i) => equivalenti(data, leggi(attesa.valori[i]!))));
    }
    case 'disequazione':
      return esito(stesseSoluzioni(leggi(risposta), leggi(attesa.soluzione), attesa.incognita));
    case 'insieme': {
      const date = separaSoluzioni(risposta).map((parte) => leggiValore(parte, attesa.incognita));
      const attese = attesa.valori.map(leggi);
      // Prima si confronta tutto: un valore illeggibile non deve diventare un errore.
      const coincidenze = date.map((data) => attese.map((soluzione) => equivalenti(data, soluzione)));
      const tutteGiuste = coincidenze.every((riga) => riga.includes(true));
      const tutteTrovate = attese.every((_, j) => coincidenze.some((riga) => riga[j]));
      return esito(tutteGiuste && tutteTrovate);
    }
  }
}

/** Vero per 78,5 al posto di 25π: il calcolo è giusto, ma π andava lasciato. */
function approssimaPi(data: Espressione, attesa: Espressione): boolean {
  if (incognite(data).size > 0) return false;
  const conPi = (e: Espressione): Espressione =>
    e.tipo === 'incognita' && e.nome === PI_GRECO
      ? { tipo: 'numero', testo: String(Math.PI) }
      : 'argomenti' in e
        ? { ...e, argomenti: e.argomenti.map(conPi) }
        : e;
  const [dato, esatto] = [valuta(data), valuta(conPi(attesa))];
  if (!dato || !esatto) return false;
  const [a, b] = [dato, esatto].map((v) => ('esatto' in v ? aNumero(v.esatto) : v.reale)) as [number, number];
  return Math.abs(a - b) <= 0.005 * Math.abs(b);
}

const CONFRONTI = new Set(['minore', 'minore-uguale', 'maggiore', 'maggiore-uguale', 'e', 'o']);

/** Legge un valore, togliendo l'eventuale "x =" (o "= x"). */
function leggiValore(risposta: string, incognita?: string): Espressione {
  const letta = leggi(risposta);
  if (CONFRONTI.has(letta.tipo)) throw new NonInterpretabile('illeggibile');
  if (letta.tipo !== 'uguale') return letta;
  const [sinistra, destra] = letta.argomenti as [Espressione, Espressione];
  const eIncognita = (lato: Espressione) => lato.tipo === 'incognita' && lato.nome === incognita;
  const valore = eIncognita(sinistra) ? destra : eIncognita(destra) ? sinistra : null;
  if (!valore) throw new NonInterpretabile('illeggibile');
  if (incognite(valore).size > 0) throw new NonInterpretabile('incognita-di-troppo');
  return valore;
}

/** Toglie il simbolo % finale quando la domanda chiede una percentuale. */
const senzaPercento = (attesa: { percentuale?: true }, risposta: string) =>
  attesa.percentuale ? risposta.replace(/\\%\s*$|%\s*$/, '') : risposta;

/** Legge "2; -1", "(2; -1)" oppure "x = 2; y = -1", anche in ordine inverso se ci sono le lettere. */
function leggiCoppia(risposta: string, nomi: readonly [string, string]): [Espressione, Espressione] {
  const parti = separaSoluzioni(risposta.replace(/^\s*(\\left)?\((.*;.*)(\\right)?\)\s*$/, '$2'));
  if (parti.length !== 2) throw new NonInterpretabile(risposta.trim() === '' ? 'vuota' : 'coppia');
  const lette = parti.map((parte) => {
    const letta = leggi(parte);
    const sinistra = letta.tipo === 'uguale' ? letta.argomenti[0]! : null;
    return { letta, nome: sinistra?.tipo === 'incognita' ? sinistra.nome : null };
  });
  const invertita = lette[0]!.nome === nomi[1] && lette[1]!.nome === nomi[0];
  const [prima, seconda] = invertita ? [parti[1]!, parti[0]!] : [parti[0]!, parti[1]!];
  return [leggiValore(prima, nomi[0]), leggiValore(seconda, nomi[1])];
}

/** Le soluzioni si separano con il punto e virgola, perché la virgola è decimale. Si accetta anche "x=2 ∨ x=3". */
function separaSoluzioni(risposta: string): string[] {
  return risposta
    .replace(/\\left|\\right|\\[{}]|\\[lr]brace/g, ' ')
    .split(/;|\\lor|\\vee|∨/);
}

function entroTolleranza(risposta: Espressione, valore: string, tolleranza: string): boolean {
  if (incognite(risposta).size > 0) throw new NonInterpretabile('incognita-di-troppo');
  const dato = valuta(risposta);
  if (!dato) throw new NonInterpretabile('non-definita');
  const centro = decimale(valore);
  const margine = decimale(tolleranza);
  if (!('esatto' in dato)) return Math.abs(dato.reale - aNumero(centro)) <= aNumero(margine);
  const differenza = somma(dato.esatto, opposto(centro));
  const assoluta = razionale(differenza.n < 0n ? -differenza.n : differenza.n, differenza.d);
  return assoluta.n * margine.d <= margine.n * assoluta.d;
}

function decimale(testo: string): Razionale {
  const valore = daDecimale(testo);
  if (!valore) throw new Error(`Valore decimale non valido: ${testo}`);
  return valore;
}
