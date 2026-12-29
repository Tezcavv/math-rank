import type { Rank } from '../../domain/rank';

export type Rgb = readonly [number, number, number];

export const mescolaRgb = (a: Rgb, b: Rgb, quota: number): Rgb => [
  a[0] + (b[0] - a[0]) * quota,
  a[1] + (b[1] - a[1]) * quota,
  a[2] + (b[2] - a[2]) * quota,
];

export const css = (colore: Rgb, opacita = 1) =>
  `rgba(${colore.map((valore) => Math.round(valore)).join()},${opacita})`;

/** Legge un colore #rrggbb del tema: il Canvas usa così gli stessi valori del resto dell'app. */
function dalTema(variabile: string): Rgb {
  const valore = getComputedStyle(document.documentElement).getPropertyValue(variabile).trim();
  const esadecimale = /^#([0-9a-f]{6})$/i.exec(valore)?.[1];
  // Un build può accorciare #ffffff in #fff.
  const corto = /^#([0-9a-f]{3})$/i.exec(valore)?.[1];
  const cifre = esadecimale ?? (corto ? [...corto].map((cifra) => cifra + cifra).join('') : null);
  if (!cifre) throw new Error(`Colore del tema non valido: ${variabile}`);
  return [0, 2, 4].map((i) => parseInt(cifre.slice(i, i + 2), 16)) as unknown as Rgb;
}

export type Aspetto = {
  /** Dal più scuro al più chiaro. */
  metallo: readonly Rgb[];
  gemma: readonly Rgb[];
  penne: number;
  lunghezzaPenne: number;
  corona: boolean;
};

/** Penne per ala, loro lunghezza e corona: più il rank è alto, più lo stemma è ricco. */
const FORMA: Record<Rank, readonly [penne: number, lunghezza: number, corona: boolean]> = {
  iron: [0, 0, false],
  bronze: [1, 60, false],
  silver: [2, 78, false],
  gold: [6, 172, true],
  platinum: [6, 180, true],
  diamond: [7, 186, true],
  master: [8, 192, true],
  grandmaster: [9, 198, true],
};

export function aspettoDi(rank: Rank): Aspetto {
  const ombra = dalTema('--stemma-ombra');
  const luce = dalTema('--stemma-luce');
  const scala = (base: Rgb) => [
    mescolaRgb(base, ombra, 0.72),
    mescolaRgb(base, ombra, 0.3),
    mescolaRgb(base, luce, 0.3),
    mescolaRgb(base, luce, 0.88),
  ];
  const [penne, lunghezzaPenne, corona] = FORMA[rank];
  return {
    metallo: scala(dalTema(`--metallo-${rank}`)),
    gemma: scala(dalTema(`--gemma-${rank}`)).slice(0, 3),
    penne,
    lunghezzaPenne,
    corona,
  };
}

/** Colore lungo una scala: 0 è il primo, 1 l'ultimo. */
export function lungo(scala: readonly Rgb[], posizione: number): Rgb {
  const p = Math.min(1, Math.max(0, posizione)) * (scala.length - 1);
  const i = Math.min(scala.length - 2, Math.floor(p));
  return mescolaRgb(scala[i]!, scala[i + 1]!, p - i);
}
