import type { Casuale } from '../../domain/casuale';
import type { Esito } from '../../domain/elo';
import { applicaRisposta, divisioneDaElo, type StatoMateria } from '../../domain/rank';
import { selettorePredefinito, type Candidato, type Selettore } from '../../domain/selettore';
import { esercizioDaId, nuovoEsercizio } from '../../exercises';

export type RispostaRegistrata = {
  esercizio: string;
  argomento: string;
  eloEsercizio: number;
  esito: Esito;
  tempoMs: number;
  data: string;
};

export type Partita = {
  stato: StatoMateria;
  registro: RispostaRegistrata[];
  /** Domanda aperta: resta la stessa anche cambiando pagina, così non si può evitare. */
  domanda: { esercizio: string; inizio: number } | null;
};

const ESERCIZI_RECENTI = 50;
/** Provvisorio, finché non c'è il test iniziale: è lo stesso Elo da cui partirà il test. */
const ELO_DI_PROVA = 1200;

export function nuovaPartita(): Partita {
  const divisione = divisioneDaElo(ELO_DI_PROVA);
  return {
    stato: { elo: ELO_DI_PROVA, divisione, piccoDivisione: divisione, problemiGiocati: 0, serie: null },
    registro: [],
    domanda: null,
  };
}

export function apriDomanda(
  partita: Partita,
  candidati: readonly Candidato[],
  casuale: Casuale,
  adesso: number,
  selettore: Selettore = selettorePredefinito,
): Partita {
  if (partita.domanda || partita.stato.serie) return partita;
  const scelto = selettore({
    eloGiocatore: partita.stato.elo,
    candidati,
    argomentiPassati: partita.registro.map((risposta) => risposta.argomento),
    casuale,
  });
  const recenti = partita.registro.slice(-ESERCIZI_RECENTI).map((risposta) => risposta.esercizio);
  const esercizio = nuovoEsercizio(scelto.generatore, recenti, casuale);
  return { ...partita, domanda: { esercizio: esercizio.id, inizio: adesso } };
}

export function rispondi(partita: Partita, esito: Esito, adesso: number): Partita {
  if (!partita.domanda) throw new Error('Nessuna domanda aperta');
  const { id, argomento, elo } = esercizioDaId(partita.domanda.esercizio);
  return {
    stato: applicaRisposta(partita.stato, elo, esito),
    registro: [
      ...partita.registro,
      {
        esercizio: id,
        argomento,
        eloEsercizio: elo,
        esito,
        tempoMs: adesso - partita.domanda.inizio,
        data: new Date(adesso).toISOString(),
      },
    ],
    domanda: null,
  };
}
