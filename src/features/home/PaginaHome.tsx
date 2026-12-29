import type { StatoMateria } from '../../domain/rank';
import { NOME_APP } from '../../nome';
import { t } from '../../i18n';
import { indirizzo } from '../../ui/navigazione';
import { PulsanteLink } from '../../ui/Pulsante';
import { nomeRank } from '../../ui/rank';
import { Stemma } from '../../ui/Stemma';
import { ARGOMENTI, disponibile, titoloArgomento } from '../argomenti';

/** Pagina provvisoria: sarà sostituita dalla mappa degli argomenti e dal profilo con i rank. */
export function PaginaHome({ stato }: { stato: StatoMateria }) {
  return (
    <>
      <h1 className="font-titolo text-6xl">{NOME_APP}</h1>
      <p className="mt-2 text-2xl font-bold">{t('home.titolo')}</p>
      <p className="mt-2 text-tenue">{t('home.descrizione')}</p>
      <p className="mt-6 border-l-4 border-accento pl-3 text-sm">{t('home.provaDati')}</p>

      {ARGOMENTI.filter(disponibile).map(({ id }) => (
        <section key={id} className="mt-6 rounded-riquadro border border-bordo bg-superficie p-4 sm:p-6">
          <div className="flex items-center gap-4">
            <Stemma divisione={stato.divisione} simbolo="x" className="h-24 shrink-0" />
            <div>
              <p className="text-tenue">
                {t('materia.algebra')} · {nomeRank(stato.divisione)}
              </p>
              <h2 className="text-2xl font-bold">{titoloArgomento(id)}</h2>
            </div>
          </div>
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            <PulsanteLink href={indirizzo.lezione(id)}>{t('nav.lezione')}</PulsanteLink>
            <PulsanteLink aspetto="secondario" href={indirizzo.allenamento(id)}>
              {t('nav.allenamento')}
            </PulsanteLink>
            <PulsanteLink aspetto="secondario" href={indirizzo.classificata}>
              {t('nav.classificata')}
            </PulsanteLink>
          </div>
        </section>
      ))}
    </>
  );
}
