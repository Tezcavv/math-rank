import type { Elemento, Figura } from '../exercises/figure';

/** Mostra una figura geometrica in SVG. I colori vengono dal tema. */
export function Disegno({ figura }: { figura: Figura }) {
  const { larghezza, altezza, descrizione, elementi } = figura;
  return (
    <svg
      role="img"
      aria-label={descrizione}
      viewBox={`0 0 ${larghezza} ${altezza}`}
      className="disegno mx-auto my-4 block h-auto max-w-full"
      // La larghezza naturale evita che una figura stretta si ingrandisca fino a riempire lo schermo.
      style={{ width: larghezza * 1.15 }}
    >
      {elementi.map((elemento, i) => (
        <Pezzo key={i} elemento={elemento} />
      ))}
    </svg>
  );
}

const coppie = (punti: readonly (readonly [number, number])[]) => punti.map((punto) => punto.join(',')).join(' ');

function Pezzo({ elemento }: { elemento: Elemento }) {
  switch (elemento.tipo) {
    case 'poligono':
      return <polygon points={coppie(elemento.punti)} className={elemento.pieno ? 'pieno' : ''} />;
    case 'linea':
      return (
        <polyline
          points={coppie(elemento.punti)}
          className={`${elemento.tenue ? 'tenue' : ''} ${elemento.tratteggio ? 'tratteggio' : ''}`}
        />
      );
    case 'ellisse':
      return (
        <ellipse
          cx={elemento.centro[0]}
          cy={elemento.centro[1]}
          rx={elemento.rx}
          ry={elemento.ry}
          className={`${elemento.pieno ? 'pieno' : ''} ${elemento.tratteggio ? 'tratteggio' : ''}`}
        />
      );
    case 'punto':
      return <circle cx={elemento.in[0]} cy={elemento.in[1]} r={3.5} className="punto" />;
    case 'testo': {
      const [dx] = elemento.verso ?? [0];
      return (
        <text x={elemento.in[0]} y={elemento.in[1]} textAnchor={dx > 0.35 ? 'start' : dx < -0.35 ? 'end' : 'middle'} dominantBaseline="central">
          {elemento.testo}
        </text>
      );
    }
  }
}
