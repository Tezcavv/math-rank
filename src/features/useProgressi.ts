import { useCallback, useEffect, useRef, useState } from 'react';
import { nuoviProgressi, type Progressi } from '../domain/progressi';
import { ConflittoSchede, type Archivio } from '../storage/archivio';
import { DatiNonValidi, leggiFormato } from '../storage/formato';

/** Applica un cambiamento ai progressi: la funzione riceve quelli attuali e restituisce i nuovi. */
export type Aggiorna = (cambia: (attuali: Progressi) => Progressi) => void;

export type StatoSalvataggio =
  | { tipo: 'caricamento' }
  /** salvataggioFallito: si può giocare, ma i progressi non restano. */
  | { tipo: 'pronto'; progressi: Progressi; salvataggioFallito: boolean }
  /** I dati ci sono ma non si leggono: non vanno sovrascritti. */
  | { tipo: 'illeggibile'; motivo: 'formato' | 'futura'; grezzi: unknown }
  | { tipo: 'altra-scheda' };

/** Carica i progressi all'avvio e li salva a ogni cambiamento. */
export function useProgressi(archivio: Archivio): [StatoSalvataggio, Aggiorna] {
  const [stato, setStato] = useState<StatoSalvataggio>({ tipo: 'caricamento' });
  // Un ref è un campo che sopravvive ai ridisegni senza provocarne: qui tiene l'ultimo valore certo.
  const attuali = useRef<Progressi | null>(null);
  const coda = useRef<Promise<void>>(Promise.resolve());

  useEffect(() => {
    let annullato = false;
    async function carica() {
      let grezzi: unknown = null;
      let progressi = nuoviProgressi();
      let salvataggioFallito = false;
      try {
        grezzi = await archivio.leggi();
        if (grezzi !== null) progressi = leggiFormato(grezzi);
      } catch (errore) {
        if (errore instanceof DatiNonValidi) {
          if (!annullato) setStato({ tipo: 'illeggibile', motivo: errore.motivo, grezzi });
          return;
        }
        // Il database non è disponibile, per esempio in alcune modalità di navigazione privata.
        salvataggioFallito = true;
      }
      if (annullato) return;
      attuali.current = progressi;
      setStato({ tipo: 'pronto', progressi, salvataggioFallito });
    }
    void carica();
    return () => {
      annullato = true;
    };
  }, [archivio]);

  const aggiorna = useCallback<Aggiorna>(
    (cambia) => {
      if (!attuali.current) return;
      const progressi = cambia(attuali.current);
      if (progressi === attuali.current) return;
      attuali.current = progressi;
      setStato((prima) => (prima.tipo === 'pronto' ? { ...prima, progressi } : prima));

      const segnala = (salvataggioFallito: boolean) =>
        setStato((prima) =>
          prima.tipo === 'pronto' && prima.salvataggioFallito !== salvataggioFallito
            ? { ...prima, salvataggioFallito }
            : prima,
        );
      // Un salvataggio alla volta, nell'ordine in cui avvengono i cambiamenti.
      coda.current = coda.current.then(async () => {
        try {
          await archivio.scrivi(progressi);
          segnala(false);
        } catch (errore) {
          if (!(errore instanceof ConflittoSchede)) return segnala(true);
          attuali.current = null;
          setStato({ tipo: 'altra-scheda' });
        }
      });
    },
    [archivio],
  );

  return [stato, aggiorna];
}
