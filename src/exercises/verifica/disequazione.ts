import { NonInterpretabile, type Espressione } from './espressione';
import { aNumero, razionale, somma, type Razionale } from './razionale';
import { valuta } from './valuta';

/** Condizione su un numero, con i valori in cui può cambiare da vera a falsa. */
type Condizione = { vera: (x: Razionale) => boolean; estremi: Razionale[] };

const CONFRONTI = {
  minore: (a: number) => a < 0,
  'minore-uguale': (a: number) => a <= 0,
  maggiore: (a: number) => a > 0,
  'maggiore-uguale': (a: number) => a >= 0,
} as const;

/** Segno di a - b, calcolato con frazioni esatte. */
function segno(a: Razionale, b: Razionale): number {
  const differenza = a.n * b.d - b.n * a.d;
  return differenza > 0n ? 1 : differenza < 0n ? -1 : 0;
}

/** Legge x > 3, -2 < x ≤ 3, x < 1 ∨ x > 3. L'incognita deve già essere sola. */
function condizione(e: Espressione, incognita: string): Condizione {
  if (e.tipo === 'e' || e.tipo === 'o') {
    const parti = e.argomenti.map((argomento) => condizione(argomento, incognita));
    return {
      vera: (x) => (e.tipo === 'e' ? parti.every(({ vera }) => vera(x)) : parti.some(({ vera }) => vera(x))),
      estremi: parti.flatMap(({ estremi }) => estremi),
    };
  }
  if (!(e.tipo in CONFRONTI)) throw new NonInterpretabile('disequazione-non-risolta');
  const confronta = CONFRONTI[e.tipo as keyof typeof CONFRONTI];

  const membri = (e as { argomenti: Espressione[] }).argomenti.map((membro) => {
    if (membro.tipo === 'incognita' && membro.nome === incognita) return null;
    const valore = valuta(membro);
    if (!valore) throw new NonInterpretabile('disequazione-non-risolta');
    if ('esatto' in valore) return valore.esatto;
    // Un estremo irrazionale si approssima: le soluzioni attese hanno sempre estremi razionali.
    return razionale(Math.round(valore.reale * 1e12), 1e12);
  });
  if (membri.filter((membro) => membro === null).length !== 1) {
    throw new NonInterpretabile('disequazione-non-risolta');
  }
  return {
    vera: (x) => membri.slice(1).every((membro, i) => confronta(segno(membri[i] ?? x, membro ?? x))),
    estremi: membri.filter((membro) => membro !== null),
  };
}

/** Confronta due insiemi di soluzioni in tutti gli estremi e in un punto di ogni intervallo tra loro. */
export function stesseSoluzioni(risposta: Espressione, soluzione: Espressione, incognita: string): boolean {
  const [a, b] = [condizione(risposta, incognita), condizione(soluzione, incognita)];
  const estremi = [...a.estremi, ...b.estremi].sort((p, q) => segno(p, q) || aNumero(p) - aNumero(q));
  const punti = [
    somma(estremi[0]!, razionale(-1)),
    ...estremi.flatMap((estremo, i) => {
      const prossimo = estremi[i + 1] ?? somma(estremo, razionale(2));
      const media = somma(estremo, prossimo);
      return [estremo, razionale(media.n, media.d * 2n)];
    }),
  ];
  return punti.every((x) => a.vera(x) === b.vera(x));
}
