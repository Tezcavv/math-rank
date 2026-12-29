import { MATERIE, type Materia, type Progressi, type ProgressiMateria } from '../../domain/progressi';
import { lpMostrati } from '../../domain/rank';
import { t } from '../../i18n';
import { NOME_APP } from '../../nome';
import { BarraLp } from '../../ui/BarraLp';
import { SIMBOLI } from '../../ui/materie';
import { indirizzo } from '../../ui/navigazione';
import { PulsanteLink } from '../../ui/Pulsante';
import { nomeRank } from '../../ui/rank';
import { Stemma } from '../../ui/Stemma';

const IN_ARRIVO = [
  { nome: 'geometria', simbolo: '△' },
  { nome: 'funzioni', simbolo: '∫' },
  { nome: 'dati', simbolo: 'σ' },
] as const;

export function PaginaHome({ progressi }: { progressi: Progressi }) {
  return (
    <>
      <h1 className="font-titolo text-6xl">{NOME_APP}</h1>
      <p className="mt-1 text-2xl font-bold">{t('home.titolo')}</p>
      <p className="mt-2 text-tenue">{t('home.descrizione')}</p>
      {MATERIE.map((materia) => (
        <SchedaMateria key={materia} materia={materia} progressi={progressi.materie[materia]} />
      ))}
      <h2 className="mt-10 mb-3 text-xl font-bold">{t('home.inArrivo')}</h2>
      <ul className="grid grid-cols-3 gap-3 text-center text-sm">
        {IN_ARRIVO.map(({ nome, simbolo }) => (
          <li key={nome} className="rounded-riquadro border border-bordo p-3 text-tenue">
            <Stemma divisione={null} simbolo={simbolo} className="mx-auto mb-2 h-16" />
            {t(`materia.${nome}`)}
          </li>
        ))}
      </ul>
    </>
  );
}

function azioneGioca({ stato, test }: ProgressiMateria) {
  if (stato) return stato.serie ? 'home.serie' : 'home.gioca';
  return test ? 'home.riprendiTest' : 'home.inizia';
}

function SchedaMateria({ materia, progressi }: { materia: Materia; progressi: ProgressiMateria }) {
  const { stato } = progressi;
  return (
    <section className="mt-6 rounded-riquadro border border-bordo bg-superficie p-4 sm:p-6">
      <div className="flex items-center gap-4">
        <Stemma divisione={stato?.divisione ?? null} simbolo={SIMBOLI[materia]} className="h-24 shrink-0" />
        <div className="grow">
          <h2 className="text-2xl font-bold">{t(`materia.${materia}`)}</h2>
          {stato ? (
            <>
              <p className="mb-2 flex justify-between gap-2 tabular-nums">
                <span>{nomeRank(stato.divisione)}</span>
                <span>{t('rank.lp', { lp: lpMostrati(stato) })}</span>
              </p>
              <BarraLp stato={stato} />
            </>
          ) : (
            <p className="text-tenue">{t('rank.nonClassificata')}</p>
          )}
        </div>
      </div>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <PulsanteLink href={indirizzo.gioca(materia)}>{t(azioneGioca(progressi))}</PulsanteLink>
        <PulsanteLink aspetto="secondario" href={indirizzo.mappa(materia)}>
          {t('home.mappa')}
        </PulsanteLink>
      </div>
    </section>
  );
}
