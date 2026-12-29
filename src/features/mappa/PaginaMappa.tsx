import type { Materia, Progressi } from '../../domain/progressi';
import { divisioneDaElo } from '../../domain/rank';
import { t } from '../../i18n';
import { BarraPadronanza } from '../../ui/BarraPadronanza';
import { indirizzo } from '../../ui/navigazione';
import { PulsanteLink } from '../../ui/Pulsante';
import { nomeRank } from '../../ui/rank';
import { argomentiDi, disponibile, titoloArgomento, trovaArgomento, type Argomento } from '../argomenti';

/** Gli argomenti di una materia raggruppati per livello, con i prerequisiti anche di altre materie. */
export function PaginaMappa({ materia, progressi }: { materia: Materia; progressi: Progressi }) {
  const argomenti = argomentiDi(materia);
  const livelli = [...new Set(argomenti.map(({ elo }) => divisioneDaElo(elo)))].sort((a, b) => a - b);
  const mia = progressi.materie[materia].stato?.divisione;

  return (
    <>
      <h1 className="font-titolo text-5xl">{t(`materia.${materia}`)}</h1>
      <p className="my-3">{t('mappa.testo')}</p>
      <PulsanteLink href={indirizzo.gioca(materia)}>{t('home.gioca')}</PulsanteLink>
      {livelli.map((livello) => (
        <section key={livello} className="mt-8">
          <h2
            className={`mb-3 border-l-4 pl-3 text-xl font-bold ${livello === mia ? 'border-accento text-accento' : 'border-bordo'}`}
          >
            {nomeRank(livello)}
          </h2>
          <ul className="grid gap-3 sm:grid-cols-2">
            {argomenti
              .filter(({ elo }) => divisioneDaElo(elo) === livello)
              .map((argomento) => (
                <Nodo key={argomento.id} argomento={argomento} padronanza={progressi.padronanza[argomento.id] ?? 0} />
              ))}
          </ul>
        </section>
      ))}
    </>
  );
}

function Nodo({ argomento, padronanza }: { argomento: Argomento; padronanza: number }) {
  const { id, prerequisiti } = argomento;
  const titolo = titoloArgomento(id);
  return (
    <li className="flex flex-col gap-3 rounded-riquadro border border-bordo bg-superficie p-4">
      <h3 className="text-lg font-bold">{titolo}</h3>
      {prerequisiti.length > 0 && (
        <p className="text-sm text-tenue">
          {t('mappa.prima')}
          {prerequisiti.map((prerequisito, i) => (
            <span key={prerequisito}>
              {i > 0 && ', '}
              {disponibile(trovaArgomento(prerequisito)!) ? (
                <a href={indirizzo.lezione(prerequisito)}>{titoloArgomento(prerequisito)}</a>
              ) : (
                titoloArgomento(prerequisito)
              )}
            </span>
          ))}
        </p>
      )}
      {disponibile(argomento) ? (
        <div className="mt-auto space-y-3">
          <BarraPadronanza valore={padronanza} />
          <div className="grid grid-cols-2 gap-2">
            <PulsanteLink aspetto="secondario" className="px-2!" href={indirizzo.lezione(id)} aria-label={`${t('nav.lezione')}: ${titolo}`}>
              {t('nav.lezione')}
            </PulsanteLink>
            <PulsanteLink aspetto="secondario" className="px-2!" href={indirizzo.allenamento(id)} aria-label={`${t('nav.allenamento')}: ${titolo}`}>
              {t('nav.allenamento')}
            </PulsanteLink>
          </div>
        </div>
      ) : (
        <p className="mt-auto text-sm text-tenue">{t('home.inArrivo')}</p>
      )}
    </li>
  );
}
