import type { Materia } from '../domain/progressi';
import { indiceDivisione, type Rank } from '../domain/rank';
import argomenti from '../../content/topics.json';
import { t, type ChiaveTesto } from '../i18n';

export type Argomento = (typeof argomenti)[number];

/** Divisione da cui l'argomento può uscire in classificata. */
export const ingressoDi = ({ rank, entra }: Argomento) => indiceDivisione(rank as Rank, entra);

/** Le lezioni esistenti. Vite le trova da solo e le scarica solo quando servono. */
export const LEZIONI = import.meta.glob<{ default: React.ComponentType }>('../../content/it/*/*.mdx');

const percorsoLezione = ({ materia, id }: Argomento) => `../../content/it/${materia}/${id}.mdx`;

export const ARGOMENTI: readonly Argomento[] = argomenti;

export const trovaArgomento = (id: string) => ARGOMENTI.find((argomento) => argomento.id === id);
export const caricaLezione = (argomento: Argomento) => LEZIONI[percorsoLezione(argomento)];
export const disponibile = (argomento: Argomento) => caricaLezione(argomento) !== undefined;

// I test sui contenuti controllano che ogni argomento abbia il suo titolo.
export const titoloArgomento = (id: string) => t(`argomento.${id}` as ChiaveTesto);

export const argomentiDi = (materia: Materia) => ARGOMENTI.filter((argomento) => argomento.materia === materia);
