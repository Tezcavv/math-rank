import { LatexSyntax } from '@cortex-js/compute-engine/latex-syntax';
import { daDecimale } from './razionale';

/** Espressione letta così com'è scritta: 2/4 resta 2/4, perché la forma può far parte della risposta. */
export type Espressione =
  | { tipo: 'numero'; testo: string }
  | { tipo: 'incognita'; nome: string }
  | { tipo: Operazione; argomenti: Espressione[] };

export type Operazione =
  | 'opposto'
  | 'somma'
  | 'differenza'
  | 'prodotto'
  | 'quoziente'
  | 'potenza'
  | 'radice'
  | 'modulo'
  | 'uguale'
  | 'minore'
  | 'minore-uguale'
  | 'maggiore'
  | 'maggiore-uguale'
  | 'e'
  | 'o';

/** Perché una risposta non si può valutare. In questi casi non conta mai come errore. */
export type MotivoIlleggibile =
  | 'vuota'
  | 'illeggibile'
  | 'numero-misto'
  | 'punto-migliaia'
  | 'frazione-ambigua'
  | 'incognita-di-troppo'
  | 'non-definita'
  | 'disequazione-non-risolta'
  | 'coppia';

/** Eccezione interna alla verifica: viene sempre trasformata in un esito "non-interpretabile". */
export class NonInterpretabile extends Error {
  readonly motivo: MotivoIlleggibile;
  constructor(motivo: MotivoIlleggibile) {
    super(motivo);
    this.motivo = motivo;
  }
}

const LUNGHEZZA_MASSIMA = 200;
const lettore = new LatexSyntax({ decimalSeparator: '{,}' });

const OPERAZIONI: Record<string, Operazione> = {
  Negate: 'opposto',
  Add: 'somma',
  Subtract: 'differenza',
  Multiply: 'prodotto',
  InvisibleOperator: 'prodotto',
  Divide: 'quoziente',
  Power: 'potenza',
  Sqrt: 'radice',
  Root: 'radice',
  Abs: 'modulo',
  Equal: 'uguale',
  Less: 'minore',
  LessEqual: 'minore-uguale',
  Greater: 'maggiore',
  GreaterEqual: 'maggiore-uguale',
  And: 'e',
  Or: 'o',
};

export const PI_GRECO = 'π';

/** Legge una risposta in LaTeX. Lancia NonInterpretabile se ci sono dubbi sul significato. */
export function leggi(latex: string): Espressione {
  return converti(lettore.parse(prepara(latex)));
}

/** Uniforma la scrittura e ferma i casi che il lettore accetterebbe con un significato sbagliato. */
function prepara(latex: string): string {
  const testo = latex
    .replace(/\\[,:;! ]|~/g, ' ')
    .replace(/−/g, '-')
    // 40° vale come 40: le domande sugli angoli chiedono sempre i gradi.
    .replace(/(\d)\s*(\^\s*\{?\s*(\\circ|°)\s*\}?|\\degree|°)\s*$/, '$1')
    .trim();
  if (testo === '') throw new NonInterpretabile('vuota');
  if (testo.length > LUNGHEZZA_MASSIMA) throw new NonInterpretabile('illeggibile');

  // 1.000 è mille in italiano, ma con il punto decimale sarebbe uno: non si può indovinare.
  if (/(?<![\d.,])[1-9]\d{0,2}(\.\d{3})+(?!\d)/.test(testo)) throw new NonInterpretabile('punto-migliaia');
  // 1/2x può voler dire (1/2)x oppure 1/(2x).
  if (/\/\s*\d+\s*[a-zA-Z(]/.test(testo)) throw new NonInterpretabile('frazione-ambigua');

  const pulito = testo
    .replace(/(\d)\s*,\s*(?=\d|\\overline|\\bar)/g, '$1{,}')
    .replace(/(?<![\d{},.])(\d{1,3})((?:\s+\d{3})+)(?![\d])/g, (gruppi) => gruppi.replace(/\s+/g, ''))
    // Il lettore dà ai due punti una precedenza diversa: 1+6:2 diventerebbe (1+6):2.
    .replace(/:/g, '\\div ');

  const incompleta = /\{\s*\}|\\placeholder|\{,\}(?!\d|\\overline|\\bar)|\d\s+\d/;
  if (incompleta.test(pulito)) throw new NonInterpretabile('illeggibile');
  return pulito;
}

/** Converte l'albero del lettore, accettando solo le operazioni previste. */
function converti(nodo: unknown): Espressione {
  if (typeof nodo === 'number') return { tipo: 'numero', testo: String(nodo) };
  if (typeof nodo === 'string') return incognita(nodo);
  if (Array.isArray(nodo)) return convertiOperazione(nodo[0], nodo.slice(1));
  if (nodo !== null && typeof nodo === 'object') {
    if ('num' in nodo) {
      const testo = String(nodo.num);
      if (daDecimale(testo)) return { tipo: 'numero', testo };
    }
    if ('sym' in nodo) return incognita(String(nodo.sym));
    if ('fn' in nodo && Array.isArray(nodo.fn)) return convertiOperazione(nodo.fn[0], nodo.fn.slice(1));
  }
  throw new NonInterpretabile('illeggibile');
}

function incognita(nome: string): Espressione {
  // π si tratta come una lettera: 25π resta esatto e si confronta come un monomio.
  if (nome === 'Pi') return { tipo: 'incognita', nome: PI_GRECO };
  if (!/^[a-zA-Z](_\w+)?$/.test(nome)) throw new NonInterpretabile('illeggibile');
  return { tipo: 'incognita', nome };
}

function convertiOperazione(nome: unknown, operandi: unknown[]): Espressione {
  // Parentesi tonde attorno a una sola espressione.
  if (nome === 'Delimiter' && operandi.length === 1) return converti(operandi[0]);

  const tipo = typeof nome === 'string' ? OPERAZIONI[nome] : undefined;
  if (!tipo) throw new NonInterpretabile('illeggibile');
  if (nome === 'InvisibleOperator') controllaProdottoImplicito(operandi);

  const argomenti = operandi.map(converti);
  if (nome === 'Sqrt') argomenti.push({ tipo: 'numero', testo: '2' });
  const attesi = tipo === 'opposto' || tipo === 'modulo' ? 1 : 2;
  // Queste operazioni accettano due o più termini, per esempio -2 < x < 3.
  const variabili = !['opposto', 'modulo', 'differenza', 'quoziente', 'potenza', 'radice', 'uguale'].includes(tipo);
  if (variabili ? argomenti.length < attesi : argomenti.length !== attesi) {
    throw new NonInterpretabile('illeggibile');
  }
  return { tipo, argomenti };
}

/** 2½ si può leggere come 2+½ oppure 2·½: in Italia si usano entrambi, quindi si chiede di riscriverlo. */
function controllaProdottoImplicito(operandi: unknown[]): void {
  const eNumero = (nodo: unknown) =>
    typeof nodo === 'number' || (nodo !== null && typeof nodo === 'object' && 'num' in nodo);
  const eFrazione = (nodo: unknown) =>
    Array.isArray(nodo) && nodo[0] === 'Divide' && nodo.slice(1).every(eNumero);
  operandi.forEach((nodo, i) => {
    if (i > 0 && eNumero(operandi[i - 1]) && eFrazione(nodo)) throw new NonInterpretabile('numero-misto');
  });
}

export function incognite(espressione: Espressione): Set<string> {
  if (espressione.tipo === 'numero') return new Set();
  if (espressione.tipo === 'incognita') return new Set([espressione.nome]);
  return new Set(espressione.argomenti.flatMap((argomento) => [...incognite(argomento)]));
}
