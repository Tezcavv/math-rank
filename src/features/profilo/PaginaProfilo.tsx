import { useId } from 'react';
import { MATERIE, type Preferenze, type Progressi } from '../../domain/progressi';
import { lpMostrati, rankGenerico } from '../../domain/rank';
import { t } from '../../i18n';
import { SIMBOLI, SIMBOLO_GENERICO } from '../../ui/materie';
import { Pulsante } from '../../ui/Pulsante';
import { nomeRank } from '../../ui/rank';
import { Stemma } from '../../ui/Stemma';
import type { Aggiorna } from '../useProgressi';
import { DatiPersonali } from './DatiPersonali';

const EFFETTI = ['sistema', 'completi', 'ridotti'] as const;

export default function PaginaProfilo({ progressi, aggiorna }: { progressi: Progressi; aggiorna: Aggiorna }) {
  const generico = rankGenerico(MATERIE.map((materia) => progressi.materie[materia].stato));
  const { preferenze } = progressi;
  const idEffetti = useId();
  const cambia = (cambi: Partial<Preferenze>) =>
    aggiorna((prima) => ({ ...prima, preferenze: { ...prima.preferenze, ...cambi } }));

  return (
    <>
      <h1 className="font-titolo text-5xl">{t('profilo.titolo')}</h1>
      <section className="mt-5 flex items-center gap-5">
        <Stemma divisione={generico?.divisione ?? null} simbolo={SIMBOLO_GENERICO} className="h-36 shrink-0" />
        <div>
          <h2 className="text-tenue">{t('rank.generico')}</h2>
          <p className="text-3xl font-bold">{generico ? nomeRank(generico.divisione) : t('rank.nonClassificata')}</p>
          {generico && <p className="tabular-nums">{t('rank.lp', { lp: lpMostrati(generico) })}</p>}
          <p className="mt-1 text-sm text-tenue">{t('rank.generico.spiegazione')}</p>
        </div>
      </section>
      <p className="mt-4 text-sm text-tenue">{t('profilo.stima')}</p>

      <ul className="mt-6 grid gap-3 sm:grid-cols-2">
        {MATERIE.map((materia) => {
          const { stato } = progressi.materie[materia];
          return (
            <li key={materia} className="flex items-center gap-4 rounded-riquadro border border-bordo bg-superficie p-4">
              <Stemma divisione={stato?.divisione ?? null} simbolo={SIMBOLI[materia]} className="h-20 shrink-0" />
              <div className="tabular-nums">
                <h2 className="text-lg font-bold">{t(`materia.${materia}`)}</h2>
                {stato ? (
                  <>
                    <p>
                      {nomeRank(stato.divisione)}, {t('rank.lp', { lp: lpMostrati(stato) })}
                    </p>
                    <p className="text-sm text-tenue">{t('rank.massimo', { rank: nomeRank(stato.piccoDivisione) })}</p>
                    <p className="text-sm text-tenue">{t('rank.giocate', { numero: stato.problemiGiocati })}</p>
                  </>
                ) : (
                  <p className="text-tenue">{t('rank.nonClassificata')}</p>
                )}
              </div>
            </li>
          );
        })}
      </ul>

      <section className="mt-10">
        <h2 className="mb-3 text-2xl font-bold">{t('preferenze.titolo')}</h2>
        <div className="flex flex-wrap items-end gap-4">
          <Pulsante aspetto="secondario" onClick={() => cambia({ audio: !preferenze.audio })}>
            {t(preferenze.audio ? 'preferenze.audio.si' : 'preferenze.audio.no')}
          </Pulsante>
          <div>
            <label htmlFor={idEffetti} className="mb-1 block text-sm">
              {t('preferenze.effetti')}
            </label>
            <select
              id={idEffetti}
              value={preferenze.effetti}
              onChange={(evento) => {
                const effetti = EFFETTI.find((valore) => valore === evento.target.value);
                if (effetti) cambia({ effetti });
              }}
              className="min-h-12 rounded-riquadro border border-bordo bg-superficie px-3"
            >
              {EFFETTI.map((valore) => (
                <option key={valore} value={valore}>
                  {t(`preferenze.effetti.${valore}`)}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>
      <DatiPersonali progressi={progressi} aggiorna={aggiorna} />
    </>
  );
}
