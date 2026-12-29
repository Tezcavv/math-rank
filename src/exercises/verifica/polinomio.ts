import type { Espressione } from './espressione';
import { daDecimale, opposto, prodotto, quoziente, razionale, somma, type Razionale } from './razionale';
import { valuta } from './valuta';

/**
 * Polinomio sviluppato: a ogni gruppo di lettere corrisponde il coefficiente, mai nullo.
 * La chiave elenca le lettere in ordine, ripetute: x²y è "xxy", il termine noto è "".
 */
export type Polinomio = ReadonlyMap<string, Razionale>;

const GRADO_MASSIMO = 12;

const costante = (valore: Razionale): Polinomio => (valore.n === 0n ? new Map() : new Map([['', valore]]));

function sommaPolinomi(a: Polinomio, b: Polinomio): Polinomio {
  const risultato = new Map(a);
  for (const [chiave, valore] of b) {
    const totale = somma(risultato.get(chiave) ?? razionale(0), valore);
    if (totale.n === 0n) risultato.delete(chiave);
    else risultato.set(chiave, totale);
  }
  return risultato;
}

function prodottoPolinomi(a: Polinomio, b: Polinomio): Polinomio {
  let risultato: Polinomio = new Map();
  for (const [lettereA, valoreA] of a) {
    for (const [lettereB, valoreB] of b) {
      const chiave = [...(lettereA + lettereB)].sort().join('');
      risultato = sommaPolinomi(risultato, new Map([[chiave, prodotto(valoreA, valoreB)]]));
    }
  }
  return risultato;
}

const scala = (polinomio: Polinomio, fattore: Razionale) => prodottoPolinomi(polinomio, costante(fattore));

/** Sviluppa un'espressione; null se non è un polinomio (lettere a denominatore, radicali...). */
export function comePolinomio(e: Espressione): Polinomio | null {
  if (e.tipo === 'numero') return costante(daDecimale(e.testo)!);
  if (e.tipo === 'incognita') return e.nome.length === 1 ? new Map([[e.nome, razionale(1)]]) : null;

  if (e.tipo === 'potenza') {
    const [base, esponente] = e.argomenti as [Espressione, Espressione];
    const valore = esponente.tipo === 'numero' ? daDecimale(esponente.testo)! : null;
    const polinomio = comePolinomio(base);
    if (polinomio && valore && valore.d === 1n && valore.n >= 0n && valore.n <= GRADO_MASSIMO) {
      let risultato: Polinomio = costante(razionale(1));
      for (let i = 0; i < valore.n; i++) risultato = prodottoPolinomi(risultato, polinomio);
      return risultato;
    }
  }
  if (e.tipo === 'quoziente') {
    const [sopra, sotto] = e.argomenti.map(comePolinomio);
    const divisore = sotto && [...sotto.keys()].join('') === '' ? sotto.get('') : null;
    return sopra && divisore ? scala(sopra, quoziente(razionale(1), divisore)) : null;
  }
  if (e.tipo === 'opposto' || e.tipo === 'somma' || e.tipo === 'differenza' || e.tipo === 'prodotto') {
    const parti: Polinomio[] = [];
    for (const argomento of e.argomenti) {
      const parte = comePolinomio(argomento);
      if (!parte) return null;
      parti.push(parte);
    }
    if (e.tipo === 'opposto') return scala(parti[0]!, razionale(-1));
    if (e.tipo === 'differenza') return sommaPolinomi(parti[0]!, scala(parti[1]!, razionale(-1)));
    return parti.reduce(e.tipo === 'somma' ? sommaPolinomi : prodottoPolinomi);
  }
  // Resta ciò che può valere come numero, per esempio 2^(-1); con lettere non è un polinomio.
  const numero = valuta(e);
  return numero && 'esatto' in numero ? costante(numero.esatto) : null;
}

/** Coefficienti di un polinomio in una sola lettera, dal termine noto in su; null se le lettere sono più di una. */
export function coefficienti(polinomio: Polinomio): Razionale[] | null {
  if (new Set([...polinomio.keys()].join('')).size > 1) return null;
  const grado = Math.max(0, ...[...polinomio.keys()].map((chiave) => chiave.length));
  const perGrado = new Map([...polinomio].map(([chiave, valore]) => [chiave.length, valore]));
  return Array.from({ length: grado + 1 }, (_, i) => perGrado.get(i) ?? razionale(0));
}

/** Grado del massimo comune divisore di due polinomi in una lettera (algoritmo di Euclide). */
export function gradoMcd(a: Razionale[], b: Razionale[]): number {
  const pulisci = (p: Razionale[]) => {
    const copia = [...p];
    while (copia.length > 0 && copia.at(-1)!.n === 0n) copia.pop();
    return copia;
  };
  let [x, y] = [pulisci(a), pulisci(b)];
  while (y.length > 0) {
    let resto = x;
    while (resto.length >= y.length) {
      const fattore = quoziente(resto.at(-1)!, y.at(-1)!);
      const salto = resto.length - y.length;
      resto = pulisci(
        resto.map((valore, i) => {
          const daTogliere = i >= salto ? prodotto(y[i - salto]!, fattore) : razionale(0);
          return somma(valore, opposto(daTogliere));
        }),
      );
    }
    [x, y] = [y, resto];
  }
  return Math.max(0, x.length - 1);
}
