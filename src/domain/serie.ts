import { intero, mescola, type Casuale } from './casuale';
import { GIOCO } from './config';
import { inizioDivisione, type StatoMateria } from './rank';

export type ArgomentoSerie = { id: string; elo: number; quotaCorrette: number };
export type DomandaSerie = { argomento: string; elo: number; ruolo: 'importante' | 'debole' | 'finale' };

/** Falso se mancano i contenuti del rank successivo: al posto della serie si mostra un avviso. */
export function serieGiocabile(divisione: number): boolean {
  return divisione < GIOCO.ultimaDivisioneConContenuti;
}

/**
 * Compone le 5 domande con gli argomenti del rank che si sta lasciando:
 * 3 argomenti diversi, il più debole e, per finire, quello di livello più alto (i problemi misti).
 */
export function componiSerie(
  divisione: number,
  argomenti: readonly ArgomentoSerie[],
  casuale: Casuale,
): DomandaSerie[] {
  if (argomenti.length < GIOCO.serie.domande) {
    throw new Error('Servono almeno 5 argomenti per comporre la serie');
  }
  const centro = inizioDivisione(divisione + 1) - GIOCO.serie.distanzaDallaSoglia;
  const scarto = GIOCO.serie.scartoLivello;
  const domanda = (argomento: ArgomentoSerie, ruolo: DomandaSerie['ruolo']): DomandaSerie => ({
    argomento: argomento.id,
    elo: centro + intero(casuale, -scarto, scarto),
    ruolo,
  });

  const finale = argomenti.reduce((a, b) => (b.elo > a.elo ? b : a));
  const altri = mescola(casuale, argomenti.filter((argomento) => argomento !== finale));
  const debole = altri.reduce((a, b) => (b.quotaCorrette < a.quotaCorrette ? b : a));
  const importanti = altri.filter((argomento) => argomento !== debole).slice(0, GIOCO.serie.domande - 2);
  return [
    ...importanti.map((argomento) => domanda(argomento, 'importante')),
    domanda(debole, 'debole'),
    domanda(finale, 'finale'),
  ];
}

/** Registra l'esito di una domanda della serie. L'Elo non cambia fino alla conclusione. */
export function registraEsitoSerie(stato: StatoMateria, corretta: boolean): StatoMateria {
  if (!stato.serie) throw new Error('Nessuna serie aperta');
  if (stato.serie.esiti.length >= GIOCO.serie.domande) throw new Error('Serie già completa');
  return { ...stato, serie: { ...stato.serie, esiti: [...stato.serie.esiti, corretta] } };
}

/** Chiude una serie completa: gli LP finali dipendono solo dal numero di risposte corrette. */
export function concludiSerie(stato: StatoMateria): StatoMateria {
  if (stato.serie?.esiti.length !== GIOCO.serie.domande) throw new Error('La serie non è completa');
  const corrette = stato.serie.esiti.filter(Boolean).length;
  const divisione = stato.divisione + (corrette >= GIOCO.serie.correttePerPassare ? 1 : 0);
  return {
    ...stato,
    elo: inizioDivisione(stato.divisione) + GIOCO.serie.puntiPerCorrette[corrette]!,
    divisione,
    piccoDivisione: Math.max(stato.piccoDivisione, divisione),
    serie: null,
  };
}
