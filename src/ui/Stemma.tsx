import type { CSSProperties } from 'react';
import { rankDi } from '../domain/rank';
import { CREPE_SCUDO, luce, SCUDO, type Punto } from './scudo';

const tinta = (colore: string, luminosita: number) =>
  `color-mix(in oklab, var(--stemma-luce) ${Math.round(luminosita * 60)}%, ` +
  `color-mix(in oklab, var(${colore}) ${40 + Math.round(luminosita * 60)}%, var(--stemma-ombra)))`;

type Props = {
  /** Null per una materia non classificata: lo stemma è grigio. */
  divisione: number | null;
  simbolo: string;
  className?: string;
  /** Crepe aperte durante la serie di promozione, da 0 a 5. Tornando a 0 si richiudono. */
  crepe?: number;
};

/** Lo stemma: metallo e gemma indicano il rank, il simbolo la materia. È decorativo: il rank va anche scritto. */
export function Stemma({ divisione, simbolo, className, crepe = 0 }: Props) {
  const rank = divisione === null ? 'assente' : rankDi(divisione);
  const colori = { '--metallo': `var(--metallo-${rank})`, '--gemma': `var(--gemma-${rank})` } as CSSProperties;

  return (
    <svg viewBox="-90 -112 180 232" aria-hidden="true" className={className} style={colori}>
      {SCUDO.map((a, i) => {
        const b = SCUDO[(i + 1) % SCUDO.length]!;
        const l = luce(a, b);
        const punto = ([x, y]: Punto, scala: number) => `${x * scala},${y * scala}`;
        const fascia = (da: number, fino: number) =>
          [punto(a, da), punto(b, da), punto(b, fino), punto(a, fino)].join(' ');
        return (
          <g key={i}>
            <polygon points={fascia(1, 0.9)} fill={tinta('--metallo', l)} />
            <polygon points={fascia(0.91, 0.8)} fill={tinta('--metallo', (1 - l) * 0.6)} />
            <polygon points={fascia(0.81, 0)} fill={tinta('--gemma', l * 0.4 + (i % 2) * 0.08)} />
          </g>
        );
      })}
      <text y="30" textAnchor="middle" fontFamily="Georgia, serif" fontSize="96" fontWeight="700" fill={tinta('--metallo', 0.95)}>
        {simbolo}
      </text>
      {CREPE_SCUDO.map((punti, i) => (
        <polyline key={punti} points={punti} pathLength="1" className={`crepa ${i < crepe ? 'crepa-aperta' : ''}`} />
      ))}
    </svg>
  );
}
