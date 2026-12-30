import type { Materia } from '../../domain/progressi';
import { candidatiPer } from '../../exercises';
import { argomentiDi, ingressoDi } from '../argomenti';
import type { Catalogo } from './flusso';

/** Argomenti ed esercizi di una materia, nel formato usato dal flusso di gioco. */
export function creaCatalogo(materia: Materia): Catalogo {
  const argomenti = argomentiDi(materia);
  const ids = argomenti.map(({ id }) => id);
  return {
    candidati: candidatiPer(ids),
    candidatiSerie: candidatiPer(ids, true),
    argomenti: argomenti.map((argomento) => ({
      id: argomento.id,
      ingresso: ingressoDi(argomento),
      finale: argomento.finale ?? false,
    })),
  };
}
