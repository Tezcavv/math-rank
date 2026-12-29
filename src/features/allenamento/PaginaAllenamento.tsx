import { useState } from 'react';
import { aggiornaPadronanza } from '../../domain/progressi';
import { candidatiPer, nuovoEsercizio, type Esercizio } from '../../exercises';
import { t } from '../../i18n';
import { indirizzo } from '../../ui/navigazione';
import { Pulsante, PulsanteLink } from '../../ui/Pulsante';
import { RiquadroDomanda } from '../../ui/RiquadroDomanda';
import { titoloArgomento } from '../argomenti';
import type { Aggiorna } from '../useProgressi';

const DIFFICOLTA = ['facile', 'media', 'difficile'] as const;
type Difficolta = (typeof DIFFICOLTA)[number];

/** Divide i generatori dell'argomento, dal più facile al più difficile, in tre gruppi. */
function generatoriPer(argomento: string, difficolta: Difficolta): string[] {
  const ordinati = candidatiPer([argomento]).sort((a, b) => a.elo - b.elo);
  const gruppo = DIFFICOLTA.indexOf(difficolta);
  const inizio = (indice: number) => Math.floor((indice * ordinati.length) / DIFFICOLTA.length);
  return ordinati.slice(inizio(gruppo), inizio(gruppo + 1)).map((candidato) => candidato.generatore);
}

function estrai(argomento: string, difficolta: Difficolta, visti: readonly string[]): Esercizio {
  const generatori = generatoriPer(argomento, difficolta);
  // A turno, così nella stessa difficoltà si vedono tutti i tipi di esercizio.
  return nuovoEsercizio(generatori[visti.length % generatori.length]!, visti, Math.random);
}

export default function PaginaAllenamento({ argomento, aggiorna }: { argomento: string; aggiorna: Aggiorna }) {
  const [difficolta, setDifficolta] = useState<Difficolta>('facile');
  const [visti, setVisti] = useState<string[]>([]);
  // Passando una funzione, il primo esercizio si crea una volta sola e non a ogni ridisegno.
  const [esercizio, setEsercizio] = useState(() => estrai(argomento, 'facile', []));

  function prossimo(scelta: Difficolta) {
    const aggiornati = [...visti, esercizio.id];
    setDifficolta(scelta);
    setVisti(aggiornati);
    setEsercizio(estrai(argomento, scelta, aggiornati));
  }

  return (
    <>
      <p className="text-tenue">{t('allenamento.titolo')}</p>
      <h1 className="font-titolo text-5xl">{titoloArgomento(argomento)}</h1>
      <p className="my-3">{t('allenamento.testo')}</p>
      <div role="group" aria-label={t('allenamento.difficolta')} className="mb-5 grid grid-cols-3 gap-2">
        {DIFFICOLTA.map((scelta) => (
          <button
            key={scelta}
            type="button"
            aria-pressed={scelta === difficolta}
            onClick={() => scelta !== difficolta && prossimo(scelta)}
            className="min-h-12 cursor-pointer rounded-riquadro border border-bordo px-2 aria-pressed:border-accento aria-pressed:bg-rilievo aria-pressed:font-bold"
          >
            {t(`allenamento.${scelta}`)}
          </button>
        ))}
      </div>
      <RiquadroDomanda
        key={esercizio.id}
        esercizio={esercizio}
        onEsito={(esito) => aggiorna((prima) => aggiornaPadronanza(prima, argomento, esito))}
        azioni={
          <>
            <Pulsante onClick={() => prossimo(difficolta)}>{t('allenamento.avanti')}</Pulsante>
            <PulsanteLink aspetto="secondario" href={indirizzo.lezione(argomento)}>
              {t('nav.lezione')}
            </PulsanteLink>
          </>
        }
      />
    </>
  );
}
