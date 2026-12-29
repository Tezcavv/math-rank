import { scegli, type Casuale } from './casuale';
import { GIOCO } from './config';

/** Un tipo di esercizio disponibile: il selettore sceglie il generatore, non i numeri. */
export type Candidato = { generatore: string; argomento: string; elo: number };

export type RichiestaSelettore = {
  eloGiocatore: number;
  candidati: readonly Candidato[];
  /** Argomenti delle domande già ricevute, dalla più vecchia alla più recente. */
  argomentiPassati: readonly string[];
  casuale: Casuale;
};

/** Firma comune: per cambiare criterio di scelta basta passare un'altra funzione. */
export type Selettore = (richiesta: RichiestaSelettore) => Candidato;

export const selettorePredefinito: Selettore = (richiesta) => {
  const { eloGiocatore, candidati, argomentiPassati, casuale } = richiesta;
  const ripasso = casuale() < GIOCO.selettore.ripasso.quota ? scegliRipasso(richiesta) : null;
  return ripasso ?? scegliPerLivello(eloGiocatore + distanzaCasuale(casuale), candidati, argomentiPassati, casuale);
};

/** Un esercizio base dell'argomento che non si vede da più tempo; null se non c'è nulla da ripassare. */
function scegliRipasso({ eloGiocatore, candidati, argomentiPassati, casuale }: RichiestaSelettore): Candidato | null {
  const { finestraArgomenti, massimoPerArgomento, ripasso } = GIOCO.selettore;
  const recenti = argomentiPassati.slice(-(finestraArgomenti - 1));
  const facili = candidati.filter(
    ({ argomento, elo }) =>
      elo <= eloGiocatore - ripasso.distanzaMinima &&
      argomentiPassati.includes(argomento) &&
      argomento !== argomentiPassati.at(-1) &&
      conta(recenti, argomento) < massimoPerArgomento,
  );
  if (facili.length === 0) return null;
  const ultimaVolta = ({ argomento }: Candidato) => argomentiPassati.lastIndexOf(argomento);
  const { argomento } = facili.reduce((a, b) => (ultimaVolta(b) < ultimaVolta(a) ? b : a));
  const suoi = facili.filter((candidato) => candidato.argomento === argomento);
  const minimo = Math.min(...suoi.map(({ elo }) => elo));
  return scegli(casuale, suoi.filter(({ elo }) => elo < minimo + GIOCO.puntiPerDivisione));
}

/** Sceglie l'esercizio adatto al livello cercato, variando gli argomenti. Lo usa anche il test iniziale. */
export function scegliPerLivello(
  livello: number,
  candidati: readonly Candidato[],
  argomentiPassati: readonly string[],
  casuale: Casuale,
): Candidato {
  if (candidati.length === 0) throw new Error('Nessun esercizio disponibile');
  const distanza = (candidato: Candidato) => Math.abs(candidato.elo - livello);
  const minima = (gruppo: readonly Candidato[]) => Math.min(...gruppo.map(distanza));

  // Mai lo stesso argomento due volte di seguito, se ne esiste un altro.
  const ultimo = argomentiPassati.at(-1);
  const diversi = candidati.filter((candidato) => candidato.argomento !== ultimo);
  let ammessi = diversi.length > 0 ? diversi : candidati;

  // Al massimo 3 domande su 10 per argomento, se resta qualcosa di livello accettabile.
  const { finestraArgomenti, massimoPerArgomento, distanzaMassimaPerVariare, tolleranzaElo } =
    GIOCO.selettore;
  const recenti = argomentiPassati.slice(-(finestraArgomenti - 1));
  const nonRipetuti = ammessi.filter(
    (candidato) => conta(recenti, candidato.argomento) < massimoPerArgomento,
  );
  if (nonRipetuti.length > 0 && minima(nonRipetuti) <= Math.max(distanzaMassimaPerVariare, minima(ammessi))) {
    ammessi = nonRipetuti;
  }

  // Fra gli esercizi di livello adatto hanno priorità gli argomenti meno coperti.
  const limite = Math.max(tolleranzaElo, minima(ammessi));
  const adatti = ammessi.filter((candidato) => distanza(candidato) <= limite);
  const copertura = (candidato: Candidato) => conta(argomentiPassati, candidato.argomento);
  const coperturaMinima = Math.min(...adatti.map(copertura));
  const menoCoperti = adatti.filter((candidato) => copertura(candidato) === coperturaMinima);

  // Prima l'argomento e poi l'esercizio, così chi ha più generatori non esce più spesso.
  const argomento = scegli(casuale, [...new Set(menoCoperti.map((candidato) => candidato.argomento))]);
  return scegli(casuale, menoCoperti.filter((candidato) => candidato.argomento === argomento));
}

function distanzaCasuale(casuale: Casuale): number {
  const { livelli } = GIOCO.selettore;
  let resto = casuale() * livelli.reduce((somma, livello) => somma + livello.peso, 0);
  for (const livello of livelli) {
    resto -= livello.peso;
    if (resto < 0) return livello.distanza;
  }
  return livelli.at(-1)!.distanza;
}

const conta = (elenco: readonly string[], elemento: string): number =>
  elenco.filter((altro) => altro === elemento).length;
