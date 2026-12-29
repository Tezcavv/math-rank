import { incognite, leggi, NonInterpretabile, type Espressione, type MotivoIlleggibile } from './espressione';
import { aNumero, daDecimale, mcd, opposto, razionale, somma, type Razionale } from './razionale';
import { equivalenti, valuta } from './valuta';

export type { MotivoIlleggibile };

/** Che cosa accetta un esercizio. Le soluzioni sono in LaTeX, con il punto decimale. */
export type RispostaAttesa =
  | { modo: 'equivalente'; valore: string; incognita?: string }
  | { modo: 'forma'; valore: string; forma: 'frazione-ridotta'; incognita?: string }
  | { modo: 'approssimata'; valore: string; tolleranza: string; incognita?: string }
  | { modo: 'insieme'; valori: string[]; incognita?: string }
  | { modo: 'scelta'; opzioni: string[]; corretta: number };

export type EsitoVerifica =
  | { esito: 'corretta' | 'errata' | 'forma-sbagliata' }
  | { esito: 'non-interpretabile'; motivo: MotivoIlleggibile };

/**
 * Verifica una risposta scritta in LaTeX; per la scelta multipla, l'indice dell'opzione.
 * Con "incognita" si accetta sia "3" sia "x = 3".
 */
export function verifica(attesa: RispostaAttesa, risposta: string): EsitoVerifica {
  try {
    return confronta(attesa, risposta);
  } catch (errore) {
    if (errore instanceof NonInterpretabile) return { esito: 'non-interpretabile', motivo: errore.motivo };
    throw errore;
  }
}

function confronta(attesa: RispostaAttesa, risposta: string): EsitoVerifica {
  const esito = (corretta: boolean): EsitoVerifica => ({ esito: corretta ? 'corretta' : 'errata' });

  switch (attesa.modo) {
    case 'scelta': {
      if (risposta === '') throw new NonInterpretabile('vuota');
      return esito(risposta === String(attesa.corretta));
    }
    case 'equivalente':
      return esito(equivalenti(leggiValore(risposta, attesa.incognita), leggi(attesa.valore)));
    case 'forma': {
      const data = leggiValore(risposta, attesa.incognita);
      if (!equivalenti(data, leggi(attesa.valore))) return esito(false);
      return eFrazioneRidotta(data) ? esito(true) : { esito: 'forma-sbagliata' };
    }
    case 'approssimata':
      return esito(entroTolleranza(leggiValore(risposta, attesa.incognita), attesa.valore, attesa.tolleranza));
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

/** Legge un valore, togliendo l'eventuale "x =" (o "= x"). */
function leggiValore(risposta: string, incognita?: string): Espressione {
  const letta = leggi(risposta);
  if (letta.tipo !== 'uguale') return letta;
  const [sinistra, destra] = letta.argomenti as [Espressione, Espressione];
  const eIncognita = (lato: Espressione) => lato.tipo === 'incognita' && lato.nome === incognita;
  const valore = eIncognita(sinistra) ? destra : eIncognita(destra) ? sinistra : null;
  if (!valore) throw new NonInterpretabile('illeggibile');
  if (incognite(valore).size > 0) throw new NonInterpretabile('incognita-di-troppo');
  return valore;
}

/** Le soluzioni si separano con il punto e virgola, perché la virgola è decimale. Si accetta anche "x=2 ∨ x=3". */
function separaSoluzioni(risposta: string): string[] {
  return risposta
    .replace(/\\left|\\right|\\[{}]|\\[lr]brace/g, ' ')
    .split(/;|\\lor|\\vee|∨/);
}

/** Intero, oppure frazione tra interi ai minimi termini. Il segno può stare davanti o al numeratore. */
function eFrazioneRidotta(espressione: Espressione): boolean {
  const comeIntero = (e: Espressione): bigint | null =>
    e.tipo === 'numero' && /^\d+$/.test(e.testo) ? BigInt(e.testo) : null;
  const senzaSegno = (e: Espressione) => (e.tipo === 'opposto' ? e.argomenti[0]! : e);

  const valore = senzaSegno(espressione);
  if (valore.tipo !== 'quoziente') return comeIntero(valore) !== null;
  const segnoGiaUsato = valore !== espressione;
  const [sopra, sotto] = valore.argomenti as [Espressione, Espressione];
  const n = comeIntero(segnoGiaUsato ? sopra : senzaSegno(sopra));
  const d = comeIntero(sotto);
  return n !== null && d !== null && d > 1n && mcd(n, d) === 1n;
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
