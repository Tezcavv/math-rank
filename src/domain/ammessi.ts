import { GIOCO } from './config';

/** Un argomento e la divisione da cui può uscire nelle domande classificate. */
export type ArgomentoLivello = { id: string; ingresso: number };

/**
 * Argomenti che possono uscire in classificata: quelli in cui si è già entrati, mai quelli più avanti.
 * Se sono troppo pochi per variare, si aggiungono i successivi più vicini.
 */
export function argomentiAmmessi<T extends ArgomentoLivello>(divisione: number, argomenti: readonly T[]): T[] {
  const ingressi = argomenti.map(({ ingresso }) => ingresso).sort((a, b) => a - b);
  const ingressoMinimo = ingressi[Math.min(GIOCO.selettore.argomentiMinimi, ingressi.length) - 1] ?? 0;
  const limite = Math.max(divisione, ingressoMinimo);
  return argomenti.filter(({ ingresso }) => ingresso <= limite);
}
