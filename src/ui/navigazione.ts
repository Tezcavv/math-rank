import { useSyncExternalStore } from 'react';
import { MATERIE, type Materia } from '../domain/progressi';

/** Pagine dell'app. L'indirizzo sta dopo il #, così GitHub Pages regge il ricaricamento della pagina. */
export type Pagina =
  | { nome: 'home' | 'profilo' | 'non-trovata' }
  | { nome: 'gioca' | 'mappa'; materia: Materia }
  | { nome: 'lezione' | 'allenamento'; argomento: string };

export const indirizzo = {
  home: '#/',
  profilo: '#/profilo',
  gioca: (materia: Materia) => `#/gioca/${materia}`,
  mappa: (materia: Materia) => `#/mappa/${materia}`,
  lezione: (argomento: string) => `#/lezione/${argomento}`,
  allenamento: (argomento: string) => `#/allenamento/${argomento}`,
};

export function leggiPagina(hash: string): Pagina {
  const [nome = '', parametro = ''] = hash.replace(/^#\/?/, '').split('/');
  if (nome === '') return { nome: 'home' };
  if (nome === 'profilo') return { nome };
  const materia = MATERIE.find((candidata) => candidata === parametro);
  if ((nome === 'gioca' || nome === 'mappa') && materia) return { nome, materia };
  if ((nome === 'lezione' || nome === 'allenamento') && parametro) return { nome, argomento: parametro };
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
