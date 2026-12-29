import { casualeDaSeme, type Casuale } from '../domain/casuale';
import type { Candidato } from '../domain/selettore';
import { GENERATORI_A05 } from './generatori/A05';
import type { Esercizio, Generatore } from './tipi';

export type { Esercizio };

export const GENERATORI: readonly Generatore[] = [...GENERATORI_A05];

/** I generatori di uno o più argomenti, nel formato usato dal selettore delle domande. */
export function candidatiPer(argomenti: readonly string[], soloPerSerie = false): Candidato[] {
  return GENERATORI.filter(
    (generatore) =>
      argomenti.includes(generatore.argomento) && (generatore.adattoAllaSerie || !soloPerSerie),
  ).map(
    ({ id, argomento, elo }) => ({ generatore: id, argomento, elo }),
  );
}

/** Stesso generatore e stesso seme danno sempre lo stesso esercizio. */
export function creaEsercizio(idGeneratore: string, seme: number): Esercizio {
  const generatore = GENERATORI.find((candidato) => candidato.id === idGeneratore);
  if (!generatore) throw new Error(`Generatore sconosciuto: ${idGeneratore}`);
  const { argomento, elo, adattoAllaSerie, crea } = generatore;
  return { id: `${idGeneratore}:${seme}`, argomento, elo, adattoAllaSerie, ...crea(casualeDaSeme(seme)) };
}

export function esercizioDaId(id: string): Esercizio {
  const [generatore = '', seme] = id.split(':');
  return creaEsercizio(generatore, Number(seme));
}

/** Falso per le domande salvate da una versione dell'app con generatori diversi. */
export function esercizioEsiste(id: string): boolean {
  return GENERATORI.some((generatore) => id.startsWith(`${generatore.id}:`));
}

const TENTATIVI = 30;

/** Crea un esercizio con un testo diverso da quelli recenti, finché le varianti lo permettono. */
export function nuovoEsercizio(
  idGeneratore: string,
  idRecenti: readonly string[],
  casuale: Casuale,
): Esercizio {
  const stessoTipo = idRecenti.filter((id) => id.startsWith(`${idGeneratore}:`));
  const testiVisti = new Set(stessoTipo.map((id) => esercizioDaId(id).testo));
  const nuovoSeme = () => Math.floor(casuale() * 2 ** 32);
  let esercizio = creaEsercizio(idGeneratore, nuovoSeme());
  for (let i = 0; i < TENTATIVI && testiVisti.has(esercizio.testo); i++) {
    esercizio = creaEsercizio(idGeneratore, nuovoSeme());
  }
  return esercizio;
}
