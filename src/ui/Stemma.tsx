import type { CSSProperties } from 'react';
import { rankDi } from '../domain/rank';

/* Sagoma ripresa dal prototipo in prototipi/rankup.html. */
const SCUDO = [
  [0, -104], [40, -84], [82, -78], [78, -8], [56, 52],
  [0, 112], [-56, 52], [-78, -8], [-82, -78], [-40, -84],
] as const;

/** Quanto è illuminato un lato con la luce in alto a sinistra: da 0 (ombra) a 100. */
function luce([ax, ay]: readonly [number, number], [bx, by]: readonly [number, number]): number {
  const [nx, ny] = [by - ay, ax - bx];
  const lunghezza = Math.hypot(nx, ny);
  return Math.round(50 + 50 * ((nx / lunghezza) * -0.45 + (ny / lunghezza) * -0.89));
}

const tinta = (colore: string, luminosita: number) =>
  `color-mix(in oklab, var(--stemma-luce) ${Math.round(luminosita * 0.6)}%, ` +
  `color-mix(in oklab, var(${colore}) ${40 + Math.round(luminosita * 0.6)}%, var(--stemma-ombra)))`;

/** Lo stemma: metallo e gemma indicano il rank, il simbolo indica la materia. È decorativo: il rank va anche scritto. */
export function Stemma({ divisione, simbolo, className }: { divisione: number; simbolo: string; className?: string }) {
  const rank = rankDi(divisione);
  const colori = {
    '--metallo': `var(--metallo-${rank})`,
    '--gemma': `var(--gemma-${rank})`,
  } as CSSProperties;

  return (
    <svg viewBox="-90 -112 180 232" aria-hidden="true" className={className} style={colori}>
      {SCUDO.map((a, i) => {
        const b = SCUDO[(i + 1) % SCUDO.length]!;
        const l = luce(a, b);
        const punti = (da: number, fino: number) =>
          [[a, da], [b, da], [b, fino], [a, fino]]
            .map(([punto, scala]) => (punto as readonly number[]).map((v) => v * (scala as number)).join())
            .join(' ');
        return (
          <g key={i}>
            <polygon points={punti(1, 0.9)} fill={tinta('--metallo', l)} />
            <polygon points={punti(0.91, 0.8)} fill={tinta('--metallo', (100 - l) * 0.6)} />
            <polygon points={punti(0.81, 0)} fill={tinta('--gemma', l * 0.4 + (i % 2) * 8)} />
          </g>
        );
      })}
      <text y="30" textAnchor="middle" fontFamily="Georgia, serif" fontSize="96" fontWeight="700" fill={tinta('--metallo', 95)}>
        {simbolo}
      </text>
    </svg>
  );
}
