import { lazy } from 'react';
import type { Materia } from '../../domain/progressi';
import { t } from '../../i18n';
import { indirizzo } from '../../ui/navigazione';
import { PulsanteLink } from '../../ui/Pulsante';
import { ARGOMENTI, caricaLezione, disponibile, titoloArgomento, type Argomento } from '../argomenti';
import type { Aggiorna } from '../useProgressi';
import { MiniVerifica } from './MiniVerifica';

/** Un componente "lazy" per lezione, creato una volta sola: il testo si scarica quando la si apre. */
const TESTI = new Map(
  ARGOMENTI.filter(disponibile).map((argomento) => [argomento.id, lazy(caricaLezione(argomento)!)]),
);

type Props = { argomento: Argomento; aggiorna: Aggiorna };

export default function PaginaLezione({ argomento, aggiorna }: Props) {
  const Testo = TESTI.get(argomento.id)!;
  const prerequisiti = ARGOMENTI.filter(({ id }) => argomento.prerequisiti.includes(id));
  const successivi = ARGOMENTI.filter((altro) => altro.prerequisiti.includes(argomento.id));
  return (
    <article className="lezione">
      <p className="text-tenue">{t('nav.lezione')}</p>
      <h1 className="font-titolo text-5xl">{titoloArgomento(argomento.id)}</h1>
      <p className="mt-3 border-l-4 border-accento pl-3 text-sm">{t('lezione.bozza')}</p>
      <Collegati titolo={t('lezione.prerequisiti')} argomenti={prerequisiti} />
      {/* Falso positivo: Testo viene dalla mappa TESTI, creata una volta sola fuori dal componente. */}
      {/* oxlint-disable-next-line react/static-components */}
      <Testo />
      <MiniVerifica argomento={argomento.id} aggiorna={aggiorna} />
      <div className="mt-8 flex flex-wrap gap-3">
        <PulsanteLink href={indirizzo.allenamento(argomento.id)}>{t('nav.allenamento')}</PulsanteLink>
        <PulsanteLink aspetto="secondario" href={indirizzo.mappa(argomento.materia as Materia)}>
          {t('home.mappa')}
        </PulsanteLink>
      </div>
      <Collegati titolo={t('lezione.successivi')} argomenti={successivi} />
    </article>
  );
}

function Collegati({ titolo, argomenti }: { titolo: string; argomenti: Argomento[] }) {
  if (argomenti.length === 0) return null;
  return (
    <div className="my-5 text-sm">
      <p className="font-bold">{titolo}</p>
      <ul>
        {argomenti.map((argomento) => (
          <li key={argomento.id}>
            {disponibile(argomento) ? (
              <a href={indirizzo.lezione(argomento.id)}>{titoloArgomento(argomento.id)}</a>
            ) : (
              t('lezione.inArrivo', { titolo: titoloArgomento(argomento.id) })
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
