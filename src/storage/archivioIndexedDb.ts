import type { Progressi } from '../domain/progressi';
import { ConflittoSchede, type Archivio } from './archivio';

/**
 * Nome del database: NON cambia mai, nemmeno se cambiano app o repository, o i progressi andrebbero persi.
 * È specifico perché i siti GitHub Pages dello stesso account condividono lo spazio del browser.
 */
const NOME_DATABASE = 'studio-matematica-progressi';
const TABELLA = 'progressi';
const CHIAVE = 'attuale';

type Salvataggio = { revisione: number; dati: unknown };

/**
 * IndexedDB è un piccolo database dentro il browser. La sua API usa eventi e non Promise:
 * queste due funzioni fanno da ponte, così si può usare await.
 */
function attendi<T>(richiesta: IDBRequest<T>): Promise<T> {
  return new Promise((risolvi, rifiuta) => {
    richiesta.onsuccess = () => risolvi(richiesta.result);
    richiesta.onerror = () => rifiuta(richiesta.error);
  });
}

function completata(transazione: IDBTransaction): Promise<void> {
  return new Promise((risolvi, rifiuta) => {
    transazione.oncomplete = () => risolvi();
    transazione.onabort = () => rifiuta(transazione.error);
  });
}

export class ArchivioIndexedDb implements Archivio {
  #database: Promise<IDBDatabase> | null = null;
  /** Numero dell'ultimo salvataggio visto da questa scheda. */
  #revisione = 0;

  async leggi(): Promise<unknown> {
    const tabella = (await this.#apri()).transaction(TABELLA).objectStore(TABELLA);
    const salvataggio = await attendi<Salvataggio | undefined>(tabella.get(CHIAVE));
    this.#revisione = salvataggio?.revisione ?? 0;
    return salvataggio?.dati ?? null;
  }

  async scrivi(progressi: Progressi): Promise<void> {
    const transazione = (await this.#apri()).transaction(TABELLA, 'readwrite');
    const tabella = transazione.objectStore(TABELLA);
    // Lettura e scrittura stanno nella stessa transazione: un'altra scheda non può inserirsi in mezzo.
    const salvataggio = await attendi<Salvataggio | undefined>(tabella.get(CHIAVE));
    if ((salvataggio?.revisione ?? 0) !== this.#revisione) throw new ConflittoSchede();
    const fine = completata(transazione);
    tabella.put({ revisione: this.#revisione + 1, dati: progressi } satisfies Salvataggio, CHIAVE);
    await fine;
    this.#revisione++;
  }

  #apri(): Promise<IDBDatabase> {
    this.#database ??= new Promise((risolvi, rifiuta) => {
      const richiesta = indexedDB.open(NOME_DATABASE, 1);
      richiesta.onupgradeneeded = () => richiesta.result.createObjectStore(TABELLA);
      richiesta.onsuccess = () => risolvi(richiesta.result);
      richiesta.onerror = () => rifiuta(richiesta.error);
    });
    return this.#database;
  }
}
