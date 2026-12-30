import type { Espressione } from './espressione';
import { coefficienti, comePolinomio, gradoMcd, type Polinomio } from './polinomio';
import { mcd } from './razionale';
import { equivalenti } from './valuta';

/**
 * Forma richiesta a una risposta che ha già il valore giusto. Si guarda com'è scritta, non quanto vale:
 * 2/4 vale 1/2 ma non è ridotta ai minimi termini.
 */
export type Forma =
  /** Un risultato già calcolato: 12, 0,75 oppure 3/4, non 3·4 né 6/8. */
  | { tipo: 'numero' }
  /** Un numero intero o decimale: 0,75 ma non 3/4. */
  | { tipo: 'decimale' }
  /** Intero, oppure frazione tra interi ai minimi termini. */
  | { tipo: 'frazione-ridotta' }
  /** Una sola potenza, con la base indicata. */
  | { tipo: 'potenza'; base: string }
  /** a · 10^n con a tra 1 e 10. */
  | { tipo: 'scientifica' }
  /** Prodotto di potenze di numeri primi. */
  | { tipo: 'fattori-primi' }
  /** Somma di monomi, senza parentesi e senza termini simili. */
  | { tipo: 'polinomio' }
  /** Prodotto del numero indicato di fattori con lettere (contando gli esponenti), senza fattori numerici nascosti. */
  | { tipo: 'fattorizzata'; fattori: number }
  /** Una sola frazione, senza fattori comuni sopra e sotto. */
  | { tipo: 'frazione-algebrica' }
  /** Un numero già calcolato per π: 25π, non 5·5π né 78,5. */
  | { tipo: 'pi-greco' }
  /** Radicali semplificati, senza radici a denominatore. */
  | { tipo: 'radicale' };

export function haForma(e: Espressione, forma: Forma): boolean {
  switch (forma.tipo) {
    case 'numero':
      return eNumero(senzaSegno(e)) || eFrazioneRidotta(e);
    case 'decimale':
      return eNumero(senzaSegno(e));
    case 'frazione-ridotta':
      return eFrazioneRidotta(e);
    case 'potenza':
      return (
        e.tipo === 'potenza' &&
        eIntero(senzaSegno(e.argomenti[1]!)) &&
        equivalenti(e.argomenti[0]!, { tipo: 'numero', testo: forma.base })
      );
    case 'scientifica':
      return eScientifica(e);
    case 'fattori-primi':
      return fattori(e).every(({ base }) => ePrimo(comeIntero(base)));
    case 'pi-greco':
    case 'polinomio':
      return ePolinomioRidotto(e);
    case 'fattorizzata':
      return eFattorizzata(e, forma.fattori);
    case 'frazione-algebrica':
      return eFrazioneAlgebricaRidotta(e);
    case 'radicale': {
      const termini = radicali(e);
      return termini !== null && new Set(termini).size === termini.length;
    }
  }
}

const senzaSegno = (e: Espressione): Espressione => (e.tipo === 'opposto' ? e.argomenti[0]! : e);
const comeIntero = (e: Espressione): bigint | null =>
  e.tipo === 'numero' && /^\d+$/.test(e.testo) ? BigInt(e.testo) : null;
const eIntero = (e: Espressione) => comeIntero(e) !== null;
const eNumero = (e: Espressione) => e.tipo === 'numero' && /^\d*(\.\d*(\(\d+\))?)?$/.test(e.testo);

/** Il segno può stare davanti oppure al numeratore. */
function eFrazioneRidotta(e: Espressione): boolean {
  const valore = senzaSegno(e);
  if (valore.tipo !== 'quoziente') return eIntero(valore);
  const segnoGiaUsato = valore !== e;
  const [sopra, sotto] = valore.argomenti as [Espressione, Espressione];
  const n = comeIntero(segnoGiaUsato ? sopra : senzaSegno(sopra));
  const d = comeIntero(sotto);
  return n !== null && d !== null && d > 1n && mcd(n, d) === 1n;
}

function eScientifica(e: Espressione): boolean {
  // Il lettore trasforma da solo 3,2·10^5 nel numero "3.2e5".
  if (e.tipo === 'numero') return /^[1-9](\.\d+)?e/.test(e.testo);
  if (e.tipo !== 'prodotto' || e.argomenti.length !== 2) return false;
  const [mantissa, potenza] = e.argomenti as [Espressione, Espressione];
  return (
    mantissa.tipo === 'numero' &&
    /^[1-9](\.\d+)?$/.test(mantissa.testo) &&
    potenza.tipo === 'potenza' &&
    comeIntero(potenza.argomenti[0]!) === 10n &&
    eIntero(senzaSegno(potenza.argomenti[1]!))
  );
}

type Fattore = { base: Espressione; esponente: number };

/** Scompone un prodotto nei fattori scritti, entrando nei prodotti annidati e nelle potenze. */
function fattori(e: Espressione, esponente = 1): Fattore[] {
  if (e.tipo === 'prodotto') return e.argomenti.flatMap((argomento) => fattori(argomento, esponente));
  if (e.tipo === 'potenza') {
    const n = comeIntero(e.argomenti[1]!);
    if (n !== null && n > 0n && n < 100n) return fattori(e.argomenti[0]!, esponente * Number(n));
  }
  return [{ base: e, esponente }];
}

function ePrimo(n: bigint | null): boolean {
  if (n === null || n < 2n) return false;
  for (let d = 2n; d * d <= n; d++) if (n % d === 0n) return false;
  return true;
}

/** Addendi di una somma, senza badare ai segni. */
function addendi(e: Espressione): Espressione[] {
  if (e.tipo === 'somma' || e.tipo === 'differenza') return e.argomenti.flatMap(addendi);
  return e.tipo === 'opposto' ? addendi(e.argomenti[0]!) : [e];
}

/** Lettere di un monomio scritto in forma normale (un solo coefficiente, ogni lettera una volta); altrimenti null. */
function lettereMonomio(e: Espressione): string | null {
  let numeri = 0;
  const lettere = new Map<string, number>();
  const aggiungi = (parte: Espressione): boolean => {
    const p = senzaSegno(parte);
    if (p.tipo === 'prodotto') return p.argomenti.every(aggiungi);
    if (p.tipo === 'quoziente' && eNumero(senzaSegno(p.argomenti[1]!))) {
      // 3/4 è un coefficiente; in 3x/4 il numeratore è a sua volta un monomio.
      return eNumero(senzaSegno(p.argomenti[0]!)) ? ++numeri === 1 : aggiungi(p.argomenti[0]!);
    }
    if (p.tipo === 'numero') return eNumero(p) && ++numeri === 1;
    const [base, esponente] = p.tipo === 'potenza' ? p.argomenti : [p, null];
    const grado = esponente ? comeIntero(esponente) : 1n;
    if (base?.tipo !== 'incognita' || grado === null || lettere.has(base.nome)) return false;
    lettere.set(base.nome, Number(grado));
    return true;
  };
  if (!aggiungi(e)) return null;
  return [...lettere].sort().map(([nome, grado]) => `${nome}${grado}`).join();
}

function ePolinomioRidotto(e: Espressione): boolean {
  const termini = addendi(e).map(lettereMonomio);
  return !termini.includes(null) && new Set(termini).size === termini.length;
}

/** Massimo comune divisore dei coefficienti, se sono interi; altrimenti null. */
function contenuto(polinomio: Polinomio): bigint | null {
  const valori = [...polinomio.values()];
  return valori.every(({ d }) => d === 1n) ? valori.reduce((attuale, { n }) => mcd(attuale, n), 0n) : null;
}

function eFattorizzata(e: Espressione, attesi: number): boolean {
  let trovati = 0;
  for (const { base, esponente } of fattori(senzaSegno(e))) {
    const polinomio = comePolinomio(senzaSegno(base));
    if (!polinomio) return false;
    if ([...polinomio.keys()].join('') === '') continue;
    // In (2x+2)(x-1) c'è ancora un 2 da raccogliere.
    if (contenuto(polinomio) !== 1n) return false;
    trovati += esponente;
  }
  return trovati === attesi;
}

function eFrazioneAlgebricaRidotta(e: Espressione): boolean {
  const frazione = senzaSegno(e);
  if (frazione.tipo !== 'quoziente') return false;
  const [sopra, sotto] = frazione.argomenti.map(comePolinomio);
  if (!sopra || !sotto) return false;
  const [a, b] = [coefficienti(sopra), coefficienti(sotto)];
  const [contenutoA, contenutoB] = [contenuto(sopra), contenuto(sotto)];
  if (!a || !b || !contenutoA || !contenutoB) return false;
  return gradoMcd(a, b) === 0 && mcd(contenutoA, contenutoB) === 1n;
}

/** Per ogni addendo il radicando (o "1" se non ha radici); null se qualcosa non è semplificato. */
function radicali(e: Espressione): string[] | null {
  switch (e.tipo) {
    case 'numero':
      return ['1'];
    case 'opposto':
      return radicali(e.argomenti[0]!);
    case 'somma':
    case 'differenza': {
      const parti = e.argomenti.map(radicali);
      return parti.includes(null) ? null : parti.flatMap((parte) => parte!);
    }
    case 'quoziente':
      return eIntero(e.argomenti[1]!) ? radicali(e.argomenti[0]!) : null;
    case 'radice': {
      const [radicando, indice] = e.argomenti.map(comeIntero);
      if (!radicando || !indice || radicando < 2n) return null;
      for (let d = 2n; d ** indice <= radicando; d++) if (radicando % d ** indice === 0n) return null;
      return [`${indice}:${radicando}`];
    }
    case 'prodotto': {
      // Un solo coefficiente e una sola radice: in 2·3√2 o √2·√3 c'è ancora da calcolare.
      const radici = e.argomenti.filter(({ tipo }) => tipo === 'radice');
      const coefficienti = e.argomenti.filter((argomento) => haForma(argomento, { tipo: 'numero' }));
      if (e.argomenti.length !== 2 || radici.length !== 1 || coefficienti.length !== 1) return null;
      return radicali(radici[0]!);
    }
    default:
      return null;
  }
}
