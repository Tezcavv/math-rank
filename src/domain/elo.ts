import { GIOCO } from './config';

export type Esito = 'corretta' | 'errata' | 'non-lo-so';

/** Probabilità stimata che il giocatore risolva il problema. */
export function attesa(eloGiocatore: number, eloProblema: number): number {
  return 1 / (1 + 10 ** ((eloProblema - eloGiocatore) / GIOCO.scalaElo));
}

/** Punti guadagnati (positivi) o persi (negativi): interi, mai zero. */
export function variazioneElo(
  eloGiocatore: number,
  eloProblema: number,
  esito: Esito,
  problemiGiocati: number,
): number {
  const k = problemiGiocati < GIOCO.problemiConKIniziale ? GIOCO.kIniziale : GIOCO.k;
  const p = attesa(eloGiocatore, eloProblema);
  const arrotonda = (punti: number) => Math.max(1, Math.round(punti));
  switch (esito) {
    case 'corretta':
      return arrotonda(k * (1 - p));
    case 'errata':
      return -arrotonda(k * p);
    case 'non-lo-so':
      return -arrotonda(k * p * GIOCO.quotaPerditaNonLoSo);
  }
}
