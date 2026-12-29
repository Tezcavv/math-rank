import { useSyncExternalStore } from 'react';
import type { Preferenze } from '../../domain/progressi';

const richiesta = matchMedia('(prefers-reduced-motion: reduce)');

function ascolta(avvisa: () => void) {
  richiesta.addEventListener('change', avvisa);
  return () => richiesta.removeEventListener('change', avvisa);
}

/** Vero se gli effetti vanno ridotti: decide la preferenza dell'app o, se è "sistema", quella del dispositivo. */
export function useEffettiRidotti({ effetti }: Preferenze): boolean {
  const sistema = useSyncExternalStore(ascolta, () => richiesta.matches);
  return effetti === 'sistema' ? sistema : effetti === 'ridotti';
}
