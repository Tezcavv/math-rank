import { useSyncExternalStore } from 'react';

/** Pagine dell'app. L'indirizzo sta dopo il #, così GitHub Pages regge il ricaricamento della pagina. */
export type Pagina =
  | { nome: 'home' }
  | { nome: 'lezione' | 'allenamento'; argomento: string }
  | { nome: 'classificata' }
  | { nome: 'non-trovata' };

export const indirizzo = {
  home: '#/',
  lezione: (argomento: string) => `#/lezione/${argomento}`,
  allenamento: (argomento: string) => `#/allenamento/${argomento}`,
  classificata: '#/classificata',
};

export function leggiPagina(hash: string): Pagina {
  const [nome = '', argomento] = hash.replace(/^#\/?/, '').split('/');
  if (nome === '') return { nome: 'home' };
  if (nome === 'classificata') return { nome };
  if ((nome === 'lezione' || nome === 'allenamento') && argomento) return { nome, argomento };
  return { nome: 'non-trovata' };
}

function ascolta(avvisa: () => void) {
  addEventListener('hashchange', avvisa);
  return () => removeEventListener('hashchange', avvisa);
}

/** Hook: funzione che collega un componente a qualcosa di esterno. Qui lo ridisegna quando cambia l'indirizzo. */
export function useIndirizzo(): string {
  return useSyncExternalStore(ascolta, () => location.hash);
}
