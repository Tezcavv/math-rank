/** Restituisce un numero in [0, 1), come Math.random. Si passa sempre come parametro. */
export type Casuale = () => number;

/** Generatore pseudocasuale mulberry32: lo stesso seme produce sempre la stessa sequenza. */
export function casualeDaSeme(seme: number): Casuale {
  let stato = seme >>> 0;
  return () => {
    stato = (stato + 0x6d2b79f5) >>> 0;
    let x = stato;
    x = Math.imul(x ^ (x >>> 15), x | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) / 2 ** 32;
  };
}

/** Intero casuale tra min e max, estremi compresi. */
export function intero(casuale: Casuale, min: number, max: number): number {
  return min + Math.floor(casuale() * (max - min + 1));
}

export function scegli<T>(casuale: Casuale, elementi: readonly T[]): T {
  if (elementi.length === 0) throw new Error('Nessun elemento tra cui scegliere');
  return elementi[Math.floor(casuale() * elementi.length)]!;
}

/** Restituisce una copia mescolata (Fisher-Yates). */
export function mescola<T>(casuale: Casuale, elementi: readonly T[]): T[] {
  const copia = [...elementi];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = intero(casuale, 0, i);
    [copia[i], copia[j]] = [copia[j]!, copia[i]!];
  }
  return copia;
}
