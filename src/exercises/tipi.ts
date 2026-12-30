import type { Casuale } from '../domain/casuale';
import type { Figura } from './figure';
import type { RispostaAttesa } from './verifica';

export type Esercizio = {
  /** Generatore e seme, per esempio "A05-base:1234": basta per ricreare lo stesso esercizio. */
  id: string;
  argomento: string;
  elo: number;
  /** Testo con formule LaTeX: $...$ nella riga, $$...$$ su una riga propria. */
  testo: string;
  /** Disegno sotto il testo. La domanda si deve poter risolvere anche con il solo testo e la descrizione. */
  figura?: Figura;
  risposta: RispostaAttesa;
  /** Paragrafi separati da una riga vuota. */
  soluzione: string;
  /** Solo risposte aperte. */
  adattoAllaSerie: boolean;
};

export type Generatore = {
  id: string;
  argomento: string;
  elo: number;
  adattoAllaSerie: boolean;
  crea: (casuale: Casuale) => Pick<Esercizio, 'testo' | 'figura' | 'risposta' | 'soluzione'>;
};
