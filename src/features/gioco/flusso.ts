import { argomentiAmmessi, type ArgomentoLivello } from '../../domain/ammessi';
import { scegli, type Casuale } from '../../domain/casuale';
import { GIOCO } from '../../domain/config';
import type { Esito } from '../../domain/elo';
import type { ProgressiMateria, RispostaRegistrata } from '../../domain/progressi';
import { applicaRisposta, divisioneDaElo, inizioDivisione, rankDi } from '../../domain/rank';
import {
  scegliPerLivello,
  selettorePredefinito,
  type Candidato,
  type Selettore,
} from '../../domain/selettore';
import { componiSerie, concludiSerie, registraEsitoSerie, type ArgomentoSerie } from '../../domain/serie';
import { nuovoTest, rispondiAlTest, statoDaTest, testFinito } from '../../domain/testIniziale';
import { esercizioDaId, esercizioEsiste, nuovoEsercizio } from '../../exercises';

/** Esercizi disponibili per una materia. */
export type Catalogo = {
  candidati: readonly Candidato[];
  /** Solo quelli a risposta aperta. */
  candidatiSerie: readonly Candidato[];
  /** finale: adatto all'ultima domanda della serie. */
  argomenti: readonly (ArgomentoLivello & { finale: boolean })[];
};

type Contesto = { catalogo: Catalogo; casuale: Casuale; adesso: number; selettore?: Selettore };

export type Modo = RispostaRegistrata['modo'];

export function modoAttuale(progressi: ProgressiMateria): Modo {
  if (!progressi.stato) return 'test';
  return progressi.stato.serie ? 'serie' : 'classificata';
}

const ESERCIZI_RECENTI = 100;

/**
 * Apre la prossima domanda del test, della serie o della classificata. Se ce n'è già una aperta non
 * cambia nulla: è ciò che impedisce di evitare una domanda ricaricando la pagina.
 */
export function apriDomanda(progressi: ProgressiMateria, contesto: Contesto): ProgressiMateria {
  const { catalogo, casuale, adesso, selettore = selettorePredefinito } = contesto;
  // Un aggiornamento dell'app può aver tolto il generatore di una domanda salvata: se ne apre un'altra.
  if (progressi.domanda && esercizioEsiste(progressi.domanda.esercizio)) return progressi;

  const recenti = progressi.registro.slice(-ESERCIZI_RECENTI).map((risposta) => risposta.esercizio);
  const argomentiPassati = progressi.registro.map((risposta) => risposta.argomento);
  const conDomanda = (generatore: string): ProgressiMateria => ({
    ...progressi,
    domanda: { esercizio: nuovoEsercizio(generatore, recenti, casuale).id, inizio: adesso },
  });

  const candidatiAmmessi = (divisione: number) => {
    const ammessi = new Set(argomentiAmmessi(divisione, catalogo.argomenti).map(({ id }) => id));
    return catalogo.candidati.filter(({ argomento }) => ammessi.has(argomento));
  };

  const { stato } = progressi;
  if (!stato) {
    const test = progressi.test ?? nuovoTest();
    const scelto = scegliPerLivello(test.stima, candidatiAmmessi(divisioneDaElo(test.stima)), argomentiPassati, casuale);
    return { ...conDomanda(scelto.generatore), test };
  }
  if (stato.serie) {
    const valida = stato.serie.domande.length > 0 && stato.serie.domande.every(esercizioEsiste);
    const serie = valida
      ? stato.serie
      : { domande: domandeSerie(stato.divisione, progressi, catalogo, recenti, casuale), esiti: [] };
    return {
      ...progressi,
      stato: { ...stato, serie },
      domanda: { esercizio: serie.domande[serie.esiti.length]!, inizio: adesso },
    };
  }
  const scelto = selettore({
    eloGiocatore: stato.elo,
    candidati: candidatiAmmessi(stato.divisione),
    argomentiPassati,
    casuale,
  });
  return conDomanda(scelto.generatore);
}

/** Registra la risposta alla domanda aperta e applica le regole del test, della serie o della classificata. */
export function rispondi(
  progressi: ProgressiMateria,
  esito: Esito,
  adesso: number,
  divisioneMinima: number = GIOCO.divisioneMinima,
): ProgressiMateria {
  if (!progressi.domanda) throw new Error('Nessuna domanda aperta');
  const { id, argomento, elo } = esercizioDaId(progressi.domanda.esercizio);
  const modo = modoAttuale(progressi);
  const risposta: RispostaRegistrata = {
    modo,
    esercizio: id,
    argomento,
    eloEsercizio: elo,
    esito,
    tempoMs: adesso - progressi.domanda.inizio,
    data: new Date(adesso).toISOString(),
  };
  const nuovi: ProgressiMateria = {
    ...progressi,
    domanda: null,
    registro: [...progressi.registro, risposta],
  };
  const corretta = esito === 'corretta';

  if (!progressi.stato) {
    const test = rispondiAlTest(progressi.test ?? nuovoTest(), corretta, divisioneMinima);
    return testFinito(test) ? { ...nuovi, test: null, stato: statoDaTest(test) } : { ...nuovi, test };
  }
  if (modo === 'classificata') return { ...nuovi, stato: applicaRisposta(progressi.stato, elo, esito, divisioneMinima) };

  const stato = registraEsitoSerie(progressi.stato, corretta);
  const completa = stato.serie!.esiti.length === GIOCO.serie.domande;
  return { ...nuovi, stato: completa ? concludiSerie(stato) : stato };
}

function domandeSerie(
  divisione: number,
  progressi: ProgressiMateria,
  { candidatiSerie, argomenti }: Catalogo,
  recenti: readonly string[],
  casuale: Casuale,
): string[] {
  const livello = inizioDivisione(divisione + 1) - GIOCO.serie.distanzaDallaSoglia;
  const conEsercizi = argomenti.filter(({ id }) => candidatiSerie.some(({ argomento }) => argomento === id));
  // In Bronze gli argomenti delle prime classi sono troppo facili per la serie: servono quelli vicini al livello.
  const delRank = conEsercizi.filter(
    ({ id, ingresso }) =>
      rankDi(ingresso) === rankDi(divisione) &&
      candidatiSerie.some(
        ({ argomento, elo }) =>
          argomento === id && Math.abs(elo - livello) <= GIOCO.serie.distanzaMassimaArgomento,
      ),
  );
  // Nelle materie senza contenuti in Bronze si usano gli argomenti più vicini.
  const distanza = ({ ingresso }: ArgomentoLivello) => Math.abs(ingresso - divisione);
  const scelti =
    delRank.length >= GIOCO.serie.domande
      ? delRank
      : [...conEsercizi].sort((a, b) => distanza(a) - distanza(b)).slice(0, GIOCO.serie.domande);

  const perSerie: ArgomentoSerie[] = scelti.map(({ id, finale }) => ({
    id,
    finale,
    quotaCorrette: quotaCorrette(progressi.registro, id),
  }));

  return componiSerie(divisione, perSerie, casuale).map((domanda) => {
    const tipi = candidatiSerie.filter((candidato) => candidato.argomento === domanda.argomento);
    const minima = Math.min(...tipi.map((tipo) => Math.abs(tipo.elo - domanda.elo)));
    const adatti = tipi.filter((tipo) => Math.abs(tipo.elo - domanda.elo) === minima);
    return nuovoEsercizio(scegli(casuale, adatti).generatore, recenti, casuale).id;
  });
}

/** Quota di risposte corrette, corretta per i campioni piccoli: chi non ha mai risposto vale il 50%. */
function quotaCorrette(registro: readonly RispostaRegistrata[], argomento: string): number {
  const risposte = registro.filter((risposta) => risposta.argomento === argomento);
  const corrette = risposte.filter((risposta) => risposta.esito === 'corretta').length;
  return (corrette + 1) / (risposte.length + 2);
}
