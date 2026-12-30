import { GIOCO } from './config';
import type { Esito } from './elo';
import type { StatoMateria } from './rank';
import type { StatoTest } from './testIniziale';

/** Materie giocabili, nell'ordine in cui compaiono. */
export const MATERIE = ['numeri', 'algebra', 'geometria', 'dati', 'funzioni'] as const;
export type Materia = (typeof MATERIE)[number];

/** La divisione più bassa di una materia: lì non si può scendere oltre. */
export function divisioneMinimaDi(materia: Materia): number {
  return materia === 'funzioni' ? GIOCO.divisioneMinimaPerMateria.funzioni : GIOCO.divisioneMinima;
}

/** Domanda aperta: resta la stessa anche ricaricando la pagina, così non si può evitare. */
export type DomandaAperta = { esercizio: string; inizio: number };

export type RispostaRegistrata = {
  modo: 'test' | 'classificata' | 'serie';
  esercizio: string;
  argomento: string;
  eloEsercizio: number;
  esito: Esito;
  tempoMs: number;
  data: string;
};

export type ProgressiMateria = {
  /** Null finché il test iniziale non è completato: la materia è "Non classificata". */
  stato: StatoMateria | null;
  test: StatoTest | null;
  domanda: DomandaAperta | null;
  registro: RispostaRegistrata[];
};

export type Preferenze = { audio: boolean; effetti: 'sistema' | 'completi' | 'ridotti' };

/** Tutto ciò che si salva sul dispositivo. Se cambia forma, serve una migrazione in src/storage/formato.ts. */
export type Progressi = {
  versione: 5;
  materie: Record<Materia, ProgressiMateria>;
  /** Da 0 a 100 per argomento; assente significa 0. */
  padronanza: Record<string, number>;
  preferenze: Preferenze;
};

export function nuoviProgressi(): Progressi {
  const vuota = (): ProgressiMateria => ({ stato: null, test: null, domanda: null, registro: [] });
  return {
    versione: 5,
    materie: { numeri: vuota(), algebra: vuota(), geometria: vuota(), dati: vuota(), funzioni: vuota() },
    padronanza: {},
    preferenze: { audio: true, effetti: 'sistema' },
  };
}

/** Restituisce una copia con una materia cambiata: lo stato di React non si modifica mai sul posto. */
export function conMateria(progressi: Progressi, materia: Materia, nuova: ProgressiMateria): Progressi {
  return { ...progressi, materie: { ...progressi.materie, [materia]: nuova } };
}

/** Aggiorna la padronanza dopo un esercizio. "Non lo so" vale come un errore. */
export function aggiornaPadronanza(progressi: Progressi, argomento: string, esito: Esito): Progressi {
  const { quotaCorretta, quotaErrata } = GIOCO.padronanza;
  const attuale = progressi.padronanza[argomento] ?? 0;
  const nuova =
    esito === 'corretta'
      ? Math.min(100, attuale + Math.max(1, Math.round((100 - attuale) * quotaCorretta)))
      : Math.round(attuale * (1 - quotaErrata));
  return { ...progressi, padronanza: { ...progressi.padronanza, [argomento]: nuova } };
}
