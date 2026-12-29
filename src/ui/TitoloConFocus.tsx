import { useEffect, useRef, type ReactNode } from 'react';

/** Titolo che riceve il focus quando compare: chi usa uno screen reader capisce che la schermata è cambiata. */
export function TitoloConFocus({ className, children }: { className: string; children: ReactNode }) {
  const titolo = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    titolo.current?.focus({ preventScroll: true });
  }, []);
  return (
    <h1 ref={titolo} tabIndex={-1} className={`outline-none ${className}`}>
      {children}
    </h1>
  );
}
