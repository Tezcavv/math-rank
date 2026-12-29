import type { ReactNode } from 'react';

/** Messaggio a tutta pagina, per i casi in cui l'app non può continuare. */
export function Avviso({ titolo, testo, children }: { titolo: string; testo: string; children?: ReactNode }) {
  return (
    <section role="alert" className="rounded-riquadro border border-accento bg-superficie p-6">
      <h1 className="text-2xl font-bold">{titolo}</h1>
      <p className="my-4">{testo}</p>
      {children}
    </section>
  );
}
