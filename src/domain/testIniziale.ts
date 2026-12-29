import { GIOCO } from './config';
import { divisioneDaElo, ELO_MINIMO, type StatoMateria } from './rank';

/** La stima è anche il livello della prossima domanda. */
export type StatoTest = { stima: number; esiti: boolean[] };

export function nuovoTest(): StatoTest {
  return { stima: GIOCO.test.eloIniziale, esiti: [] };
}

export function testFinito({ esiti }: StatoTest): boolean {
  if (esiti.length >= GIOCO.test.domandeMassime) return true;
  if (esiti.length < GIOCO.test.domandeMinime) return false;
  const ultimi = esiti.slice(-GIOCO.test.finestraStabilita);
  return ultimi.includes(true) && ultimi.includes(false);
}

/** "Non lo so" si registra come risposta non corretta. */
export function rispondiAlTest(stato: StatoTest, corretta: boolean): StatoTest {
  if (testFinito(stato)) throw new Error('Il test è già finito');
  const passi = GIOCO.test.passi;
  const passo = passi[Math.min(stato.esiti.length, passi.length - 1)]!;
  const stima = stato.stima + (corretta ? passo : -passo);
  return {
    stima: Math.min(GIOCO.test.eloMassimo, Math.max(ELO_MINIMO, stima)),
    esiti: [...stato.esiti, corretta],
  };
}

/** Assegna rank e divisione in base alla stima finale, senza serie di promozione. */
export function statoDaTest(test: StatoTest): StatoMateria {
  if (!testFinito(test)) throw new Error('Il test non è finito');
  const divisione = divisioneDaElo(test.stima);
  return { elo: test.stima, divisione, piccoDivisione: divisione, problemiGiocati: 0, serie: null };
}
