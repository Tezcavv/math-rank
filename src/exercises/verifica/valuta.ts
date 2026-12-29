import { incognite, NonInterpretabile, type Espressione } from './espressione';
import {
  aNumero,
  daDecimale,
  opposto,
  prodotto,
  quoziente,
  radiceEsatta,
  razionale,
  somma,
  uguali,
  type Razionale,
} from './razionale';

/**
 * Valore di un'espressione: esatto finché possibile. "reale" compare solo con radicali non esatti;
 * null significa non definita (per esempio una divisione per zero).
 */
type Valore = { esatto: Razionale } | { reale: number } | null;
type Punto = ReadonlyMap<string, Razionale>;

const ESPONENTE_MASSIMO = 100;
const TOLLERANZA_REALI = 1e-10;

export function valuta(espressione: Espressione, punto: Punto = new Map()): Valore {
  if (espressione.tipo === 'numero') {
    const esatto = daDecimale(espressione.testo);
    return esatto && { esatto };
  }
  if (espressione.tipo === 'incognita') {
    const esatto = punto.get(espressione.nome);
    return esatto ? { esatto } : null;
  }

  const valori: NonNullable<Valore>[] = [];
  for (const argomento of espressione.argomenti) {
    const valore = valuta(argomento, punto);
    if (!valore) return null;
    valori.push(valore);
  }
  const [a, b] = valori as [NonNullable<Valore>, NonNullable<Valore>];

  switch (espressione.tipo) {
    case 'opposto':
      return meno(a);
    case 'somma':
      return valori.reduce((x, y) => combina(x, y, somma, (p, q) => p + q));
    case 'differenza':
      return combina(a, meno(b), somma, (p, q) => p + q);
    case 'prodotto':
      return valori.reduce((x, y) => combina(x, y, prodotto, (p, q) => p * q));
    case 'quoziente':
      return eZero(b) ? null : combina(a, b, quoziente, (p, q) => p / q);
    case 'modulo':
      return comeReale(a) < 0 ? meno(a) : a;
    case 'potenza':
      return potenza(a, b);
    case 'radice':
      return radice(a, b);
    default:
      // Uguaglianze e disuguaglianze non hanno un valore.
      throw new NonInterpretabile('illeggibile');
  }
}

const comeReale = (valore: NonNullable<Valore>) =>
  'esatto' in valore ? aNumero(valore.esatto) : valore.reale;

const eZero = (valore: NonNullable<Valore>) =>
  'esatto' in valore ? valore.esatto.n === 0n : Math.abs(valore.reale) < 1e-12;

const meno = (valore: NonNullable<Valore>): NonNullable<Valore> =>
  'esatto' in valore ? { esatto: opposto(valore.esatto) } : { reale: -valore.reale };

function combina(
  a: NonNullable<Valore>,
  b: NonNullable<Valore>,
  esatta: (a: Razionale, b: Razionale) => Razionale,
  reale: (a: number, b: number) => number,
): NonNullable<Valore> {
  if ('esatto' in a && 'esatto' in b) return { esatto: esatta(a.esatto, b.esatto) };
  return { reale: reale(comeReale(a), comeReale(b)) };
}

function potenza(base: NonNullable<Valore>, esponente: NonNullable<Valore>): Valore {
  if (!('esatto' in esponente)) throw new NonInterpretabile('illeggibile');
  const { n, d } = esponente.esatto;
  if (n > ESPONENTE_MASSIMO || n < -ESPONENTE_MASSIMO || d > ESPONENTE_MASSIMO) {
    throw new NonInterpretabile('illeggibile');
  }
  if (eZero(base) && n <= 0n) return null;
  // Esponente frazionario: come nei programmi scolastici, la base non può essere negativa.
  if (d !== 1n && comeReale(base) < 0) return null;

  const radicando = d === 1n ? base : radice(base, { esatto: razionale(d) });
  if (!radicando) return null;
  if (!('esatto' in radicando)) return { reale: radicando.reale ** Number(n) };
  const assoluto = n < 0n ? -n : n;
  const risultato = razionale(radicando.esatto.n ** assoluto, radicando.esatto.d ** assoluto);
  return { esatto: n < 0n ? quoziente(razionale(1), risultato) : risultato };
}

function radice(radicando: NonNullable<Valore>, indice: NonNullable<Valore>): Valore {
  if (!('esatto' in indice) || indice.esatto.d !== 1n) return null;
  const n = Number(indice.esatto.n);
  if (n < 1 || n > ESPONENTE_MASSIMO) return null;
  if (comeReale(radicando) < 0) {
    if (n % 2 === 0) return null;
    const positiva = radice(meno(radicando), indice);
    return positiva && meno(positiva);
  }
  const esatta = 'esatto' in radicando ? radiceEsatta(radicando.esatto, n) : null;
  return esatta ? { esatto: esatta } : { reale: comeReale(radicando) ** (1 / n) };
}

function stessoValore(a: NonNullable<Valore>, b: NonNullable<Valore>): boolean {
  if ('esatto' in a && 'esatto' in b) return uguali(a.esatto, b.esatto);
  const [x, y] = [comeReale(a), comeReale(b)];
  return Math.abs(x - y) <= TOLLERANZA_REALI * Math.max(1, Math.abs(x), Math.abs(y));
}

/** Valori non banali, positivi e negativi: evitano coincidenze come x = x² in 0 e 1. */
const CAMPIONI = [
  [7, 3], [-5, 2], [11, 4], [-13, 5], [17, 6], [23, 7], [-19, 8], [29, 9],
  [31, 2], [-37, 11], [41, 12], [43, 13], [-3, 7], [5, 11], [2, 13], [53, 3],
].map(([n, d]) => razionale(n!, d!));
const CONFRONTI_MINIMI = 5;

/**
 * Confronta la risposta con la soluzione. Con le incognite calcola entrambe in più punti, con frazioni
 * esatte se non ci sono radicali, saltando i punti in cui una delle due non è definita.
 * La soluzione va scritta senza radicali quando è un numero razionale.
 */
export function equivalenti(risposta: Espressione, soluzione: Espressione): boolean {
  const nomi = [...incognite(soluzione)];
  if ([...incognite(risposta)].some((nome) => !nomi.includes(nome))) {
    throw new NonInterpretabile('incognita-di-troppo');
  }

  if (nomi.length === 0) {
    const [a, b] = [valuta(risposta), valuta(soluzione)];
    if (!b) throw new Error('Soluzione non definita');
    if (!a) throw new NonInterpretabile('non-definita');
    // Un decimale troncato, per quanto preciso, non è uguale a un numero irrazionale.
    if ('esatto' in a && 'reale' in b) return false;
    return stessoValore(a, b);
  }

  let confronti = 0;
  for (let i = 0; i < CAMPIONI.length; i++) {
    const punto = new Map(nomi.map((nome, j) => [nome, CAMPIONI[(i + j * 5) % CAMPIONI.length]!]));
    const [a, b] = [valuta(risposta, punto), valuta(soluzione, punto)];
    if (!a || !b) continue;
    if (!stessoValore(a, b)) return false;
    confronti++;
  }
  if (confronti < CONFRONTI_MINIMI) throw new NonInterpretabile('non-definita');
  return true;
}
