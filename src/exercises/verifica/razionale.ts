/**
 * Frazione esatta, sempre ridotta e con denominatore positivo.
 * BigInt è un intero senza limite di dimensione, come BigInteger in C#: "number" invece è un double.
 */
export type Razionale = { readonly n: bigint; readonly d: bigint };

export function razionale(n: bigint | number, d: bigint | number = 1): Razionale {
  let num = BigInt(n);
  let den = BigInt(d);
  if (den === 0n) throw new Error('Denominatore nullo');
  if (den < 0n) [num, den] = [-num, -den];
  const divisore = mcd(num, den);
  return { n: num / divisore, d: den / divisore };
}

/** Massimo comune divisore, sempre positivo (1 se entrambi i numeri sono 0). */
export function mcd(a: bigint, b: bigint): bigint {
  let [x, y] = [a < 0n ? -a : a, b < 0n ? -b : b];
  while (y !== 0n) [x, y] = [y, x % y];
  return x === 0n ? 1n : x;
}

export const somma = (a: Razionale, b: Razionale) => razionale(a.n * b.d + b.n * a.d, a.d * b.d);
export const opposto = (a: Razionale): Razionale => ({ n: -a.n, d: a.d });
export const prodotto = (a: Razionale, b: Razionale) => razionale(a.n * b.n, a.d * b.d);
export const quoziente = (a: Razionale, b: Razionale) => razionale(a.n * b.d, a.d * b.n);
export const uguali = (a: Razionale, b: Razionale) => a.n === b.n && a.d === b.d;
export const aNumero = (a: Razionale) => Number(a.n) / Number(a.d);

/** Legge "12", "-0.5", "0.(3)" (periodico) e "50e-2". Restituisce null se il formato è diverso. */
export function daDecimale(testo: string): Razionale | null {
  const parti = /^(-?)(\d*)(?:\.(\d*)(?:\((\d+)\))?)?(?:e([+-]?\d{1,2}))?$/i.exec(testo);
  if (!parti) return null;
  const [, segno, intera = '', decimali = '', periodo = '', esponente = '0'] = parti;
  if (intera + decimali + periodo === '') return null;
  const potenza = (esponenteDieci: number) => 10n ** BigInt(esponenteDieci);

  // Frazione generatrice: (tutte le cifre - cifre prima del periodo) / tanti 9 quante le cifre del periodo.
  const prima = BigInt(intera + decimali || '0');
  const valore = periodo
    ? razionale(BigInt(intera + decimali + periodo) - prima, (potenza(periodo.length) - 1n) * potenza(decimali.length))
    : razionale(prima, potenza(decimali.length));

  const e = Number(esponente);
  const scala = e >= 0 ? razionale(potenza(e)) : razionale(1, potenza(-e));
  const risultato = prodotto(valore, scala);
  return segno ? opposto(risultato) : risultato;
}

function radiceIntera(valore: bigint, indice: number): bigint | null {
  const stima = BigInt(Math.round(Number(valore) ** (1 / indice)));
  for (const prova of [stima - 1n, stima, stima + 1n]) {
    if (prova >= 0n && prova ** BigInt(indice) === valore) return prova;
  }
  return null;
}

/** Radice esatta di un numero non negativo; null se il risultato non è razionale. */
export function radiceEsatta(a: Razionale, indice: number): Razionale | null {
  const n = radiceIntera(a.n, indice);
  const d = radiceIntera(a.d, indice);
  return n === null || d === null ? null : razionale(n, d);
}
