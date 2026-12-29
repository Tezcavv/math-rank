/** Sagoma dello stemma, ripresa da prototipi/rankup.html. La usano lo stemma SVG e l'animazione su Canvas. */
export type Punto = readonly [number, number];

export const SCUDO: readonly Punto[] = [
  [0, -104], [40, -84], [82, -78], [78, -8], [56, 52],
  [0, 112], [-56, 52], [-78, -8], [-82, -78], [-40, -84],
];

/** Quanto è illuminato un lato con la luce in alto a sinistra: da 0 (ombra) a 1. */
export function luce([ax, ay]: Punto, [bx, by]: Punto): number {
  const [nx, ny] = [by - ay, ax - bx];
  const lunghezza = Math.hypot(nx, ny);
  return 0.5 + 0.5 * ((nx / lunghezza) * -0.45 + (ny / lunghezza) * -0.89);
}

/** Percorsi delle 5 crepe, dal centro verso il bordo. */
export const CREPE_SCUDO = [
  '0,-6 14,-38 4,-62 18,-92',
  '0,-6 34,4 48,-14 76,-20',
  '0,-6 10,34 -6,60 6,104',
  '0,-6 -30,14 -44,4 -66,24',
  '0,-6 -22,-34 -46,-36 -66,-74',
];
