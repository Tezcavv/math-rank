import { GIOCO } from '../domain/config';
import type {
  DomandaAperta,
  Preferenze,
  Progressi,
  ProgressiMateria,
  RispostaRegistrata,
} from '../domain/progressi';
import { GRANDMASTER, type StatoMateria } from '../domain/rank';
import type { StatoTest } from '../domain/testIniziale';

const VERSIONE = 1;

/** Contenuto del file esportato. L'intestazione serve a riconoscere i file di quest'app. */
const TIPO_FILE = 'studio-matematica-progressi';

export class DatiNonValidi extends Error {
  /** "futura": salvati da una versione più recente dell'app. */
  readonly motivo: 'formato' | 'futura';
  constructor(motivo: 'formato' | 'futura', dettaglio: string) {
    super(dettaglio);
    this.motivo = motivo;
  }
}

type Grezzo = Record<string, unknown>;

/**
 * Per ogni versione vecchia, la funzione che la porta alla successiva. Quando cambia la forma dei dati:
 * si aumenta VERSIONE e si aggiunge qui un passaggio, con un test che parte da dati veri vecchi.
 */
const MIGRAZIONI: Record<number, (dati: Grezzo) => Grezzo> = {};

export function migra(dati: Grezzo, migrazioni = MIGRAZIONI, versioneAttuale = VERSIONE): Grezzo {
  let attuale = dati;
  while (attuale['versione'] !== versioneAttuale) {
    const versione = attuale['versione'];
    if (typeof versione !== 'number') throw new DatiNonValidi('formato', 'versione mancante');
    if (versione > versioneAttuale) throw new DatiNonValidi('futura', `versione ${versione}`);
    const passaggio = migrazioni[versione];
    if (!passaggio) throw new DatiNonValidi('formato', `versione ${versione} sconosciuta`);
    attuale = { ...passaggio(attuale), versione: versione + 1 };
  }
  return attuale;
}

/**
 * Controlla dati di origine incerta (database o file) e li restituisce tipizzati.
 * In TypeScript i tipi spariscono a runtime: un cast non controllerebbe nulla, al contrario di C#.
 */
export function leggiFormato(dati: unknown): Progressi {
  const radice = migra(oggetto(dati, 'progressi'));
  const materie = oggetto(radice['materie'], 'materie');
  return {
    versione: VERSIONE,
    materie: {
      numeri: leggiMateria(oggetto(materie['numeri'], 'numeri')),
      algebra: leggiMateria(oggetto(materie['algebra'], 'algebra')),
    },
    padronanza: Object.fromEntries(
      Object.entries(oggetto(radice['padronanza'], 'padronanza')).map(([id, valore]) => [
        id,
        intero(valore, `padronanza ${id}`, 0, 100),
      ]),
    ),
    preferenze: leggiPreferenze(oggetto(radice['preferenze'], 'preferenze')),
  };
}

export function scriviFile(progressi: Progressi, adesso: Date): string {
  return JSON.stringify({ tipo: TIPO_FILE, esportato: adesso.toISOString(), progressi }, null, 2);
}

export function leggiFile(testo: string): Progressi {
  let contenuto: unknown;
  try {
    contenuto = JSON.parse(testo);
  } catch {
    throw new DatiNonValidi('formato', 'non è un file JSON');
  }
  const file = oggetto(contenuto, 'file');
  if (file['tipo'] !== TIPO_FILE) throw new DatiNonValidi('formato', 'tipo di file sconosciuto');
  return leggiFormato(file['progressi']);
}

function leggiMateria(dati: Grezzo): ProgressiMateria {
  return {
    stato: opzionale(dati['stato'], leggiStato),
    test: opzionale(dati['test'], leggiTest),
    domanda: opzionale(dati['domanda'], leggiDomanda),
    registro: elenco(dati['registro'], 'registro').map((voce) => leggiRisposta(oggetto(voce, 'risposta'))),
  };
}

function leggiStato(dati: Grezzo): StatoMateria {
  return {
    elo: intero(dati['elo'], 'elo', 0),
    divisione: intero(dati['divisione'], 'divisione', 0, GRANDMASTER),
    piccoDivisione: intero(dati['piccoDivisione'], 'piccoDivisione', 0, GRANDMASTER),
    problemiGiocati: intero(dati['problemiGiocati'], 'problemiGiocati', 0),
    serie: opzionale(dati['serie'], (serie) => {
      const domande = elenco(serie['domande'], 'domande').map((id) => testo(id, 'domanda'));
      const esiti = elenco(serie['esiti'], 'esiti').map((esito) => booleano(esito, 'esito'));
      if (domande.length > GIOCO.serie.domande || esiti.length > domande.length) {
        throw new DatiNonValidi('formato', 'serie incoerente');
      }
      return { domande, esiti };
    }),
  };
}

function leggiTest(dati: Grezzo): StatoTest {
  return {
    stima: intero(dati['stima'], 'stima', 0),
    esiti: elenco(dati['esiti'], 'esiti').map((esito) => booleano(esito, 'esito')),
  };
}

function leggiDomanda(dati: Grezzo): DomandaAperta {
  return { esercizio: testo(dati['esercizio'], 'esercizio'), inizio: intero(dati['inizio'], 'inizio', 0) };
}

function leggiRisposta(dati: Grezzo): RispostaRegistrata {
  return {
    modo: unoTra(dati['modo'], ['test', 'classificata', 'serie']),
    esercizio: testo(dati['esercizio'], 'esercizio'),
    argomento: testo(dati['argomento'], 'argomento'),
    eloEsercizio: intero(dati['eloEsercizio'], 'eloEsercizio', 0),
    esito: unoTra(dati['esito'], ['corretta', 'errata', 'non-lo-so']),
    // L'orologio del dispositivo può essere spostato indietro: un tempo negativo non deve bloccare i dati.
    tempoMs: intero(dati['tempoMs'], 'tempoMs', Number.MIN_SAFE_INTEGER),
    data: testo(dati['data'], 'data'),
  };
}

function leggiPreferenze(dati: Grezzo): Preferenze {
  return {
    audio: booleano(dati['audio'], 'audio'),
    effetti: unoTra(dati['effetti'], ['sistema', 'completi', 'ridotti']),
  };
}

function oggetto(valore: unknown, nome: string): Grezzo {
  if (typeof valore !== 'object' || valore === null || Array.isArray(valore)) {
    throw new DatiNonValidi('formato', `${nome}: atteso un oggetto`);
  }
  return valore as Grezzo;
}

function opzionale<T>(valore: unknown, leggi: (dati: Grezzo) => T): T | null {
  return valore === null ? null : leggi(oggetto(valore, 'valore'));
}

function elenco(valore: unknown, nome: string): unknown[] {
  if (!Array.isArray(valore)) throw new DatiNonValidi('formato', `${nome}: atteso un elenco`);
  return valore;
}

function intero(valore: unknown, nome: string, minimo: number, massimo = Number.MAX_SAFE_INTEGER): number {
  if (!Number.isSafeInteger(valore) || (valore as number) < minimo || (valore as number) > massimo) {
    throw new DatiNonValidi('formato', `${nome}: numero non valido`);
  }
  return valore as number;
}

function testo(valore: unknown, nome: string): string {
  if (typeof valore !== 'string') throw new DatiNonValidi('formato', `${nome}: atteso un testo`);
  return valore;
}

function booleano(valore: unknown, nome: string): boolean {
  if (typeof valore !== 'boolean') throw new DatiNonValidi('formato', `${nome}: atteso vero o falso`);
  return valore;
}

function unoTra<const T extends string>(valore: unknown, ammessi: readonly T[]): T {
  const trovato = ammessi.find((ammesso) => ammesso === valore);
  if (trovato === undefined) throw new DatiNonValidi('formato', `valore non previsto: ${String(valore)}`);
  return trovato;
}
