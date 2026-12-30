import { GIOCO } from './config';
import { variazioneElo, type Esito } from './elo';

export const RANK = [
  'bronze',
  'silver',
  'gold',
  'platinum',
  'diamond',
  'master',
  'grandmaster',
] as const;
export type Rank = (typeof RANK)[number];

/** Indice di Grandmaster, l'unico rank senza divisioni: 5 = Bronze V ... 34 = Master I, 35 = Grandmaster. */
export const GRANDMASTER = GIOCO.divisioneMinima + (RANK.length - 1) * GIOCO.divisioniPerRank;

export type StatoSerie = { domande: string[]; esiti: boolean[] };

/** Si salvano sia l'Elo sia la divisione: per il margine di retrocessione l'Elo da solo non basta. */
export type StatoMateria = {
  elo: number;
  divisione: number;
  piccoDivisione: number;
  problemiGiocati: number;
  serie: StatoSerie | null;
};

export const inizioDivisione = (divisione: number): number => divisione * GIOCO.puntiPerDivisione;

export const ELO_MINIMO = inizioDivisione(GIOCO.divisioneMinima);

/** Vero per la divisione I di un rank, da cui si esce solo con la serie di promozione. */
export function richiedeSerie(divisione: number): boolean {
  return divisione < GRANDMASTER && divisione % GIOCO.divisioniPerRank === GIOCO.divisioniPerRank - 1;
}

export function rankDi(divisione: number): Rank {
  return RANK[Math.floor((divisione - GIOCO.divisioneMinima) / GIOCO.divisioniPerRank)]!;
}

const NUMERI = ['V', 'IV', 'III', 'II', 'I'];

/** Il contrario di rankDi e numeroDivisione: silver e IV danno 11. */
export function indiceDivisione(rank: Rank, numero: string): number {
  const [posizione, interna] = [RANK.indexOf(rank), NUMERI.indexOf(numero)];
  if (posizione < 0 || interna < 0) throw new Error(`Divisione sconosciuta: ${rank} ${numero}`);
  return GIOCO.divisioneMinima + posizione * GIOCO.divisioniPerRank + interna;
}

/** Numero romano della divisione, da V a I; null in Grandmaster. */
export function numeroDivisione(divisione: number): string | null {
  if (divisione >= GRANDMASTER) return null;
  return NUMERI[divisione % GIOCO.divisioniPerRank]!;
}

export function lpMostrati(stato: Pick<StatoMateria, 'elo' | 'divisione'>): number {
  const lp = Math.max(0, stato.elo - inizioDivisione(stato.divisione));
  return stato.divisione === GRANDMASTER ? lp : Math.min(GIOCO.puntiPerDivisione, lp);
}

/** Divisione corrispondente a un Elo, senza considerare il margine di retrocessione. */
export function divisioneDaElo(elo: number): number {
  return Math.min(GRANDMASTER, Math.max(GIOCO.divisioneMinima, Math.floor(elo / GIOCO.puntiPerDivisione)));
}

/** Applica una domanda classificata: aggiorna l'Elo, poi sale, apre la serie o scende, mai sotto divisioneMinima. */
export function applicaRisposta(
  stato: StatoMateria,
  eloProblema: number,
  esito: Esito,
  divisioneMinima: number = GIOCO.divisioneMinima,
): StatoMateria {
  if (stato.serie) throw new Error('Domande classificate sospese: serie di promozione aperta');

  let elo = Math.max(
    inizioDivisione(divisioneMinima),
    stato.elo + variazioneElo(stato.elo, eloProblema, esito, stato.problemiGiocati),
  );
  let divisione = stato.divisione;
  let serie: StatoSerie | null = null;

  while (divisione < GRANDMASTER && elo >= inizioDivisione(divisione + 1)) {
    if (richiedeSerie(divisione)) {
      elo = inizioDivisione(divisione + 1);
      serie = { domande: [], esiti: [] };
      break;
    }
    divisione++;
  }
  while (
    divisione > divisioneMinima &&
    elo < inizioDivisione(divisione) - GIOCO.margineRetrocessione
  ) {
    divisione--;
  }

  return {
    elo,
    divisione,
    piccoDivisione: Math.max(stato.piccoDivisione, divisione),
    problemiGiocati: stato.problemiGiocati + 1,
    serie,
  };
}

/** Rank generico: media degli Elo delle materie iniziate, cioè con test completato. Null se non ce ne sono. */
export function rankGenerico(
  materie: readonly (StatoMateria | null)[],
): { elo: number; divisione: number } | null {
  const iniziate = materie.filter((materia) => materia !== null);
  if (iniziate.length === 0) return null;
  const elo = Math.round(iniziate.reduce((somma, materia) => somma + materia.elo, 0) / iniziate.length);
  return { elo, divisione: divisioneDaElo(elo) };
}
