import type { Progressi } from '../domain/progressi';

/** Dove si salvano i progressi. L'app usa solo questa interfaccia: in futuro si potrà aggiungere un server. */
export interface Archivio {
  /** Dati salvati, ancora da controllare con leggiFormato; null se non c'è nulla. */
  leggi(): Promise<unknown>;
  /** Lancia ConflittoSchede se un'altra scheda ha salvato nel frattempo. */
  scrivi(progressi: Progressi): Promise<void>;
}

export class ConflittoSchede extends Error {}
