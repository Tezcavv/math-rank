import { useEffect, useState } from 'react';
import type { Materia, Preferenze } from '../../domain/progressi';
import { lpMostrati, type StatoMateria } from '../../domain/rank';
import { esercizioDaId } from '../../exercises';
import { t } from '../../i18n';
import { SIMBOLI } from '../../ui/materie';
import { indirizzo } from '../../ui/navigazione';
import { Pulsante, PulsanteLink } from '../../ui/Pulsante';
import { nomeRank } from '../../ui/rank';
import { Stemma } from '../../ui/Stemma';
import { TitoloConFocus } from '../../ui/TitoloConFocus';
import { TestoConFormule } from '../../ui/TestoConFormule';
import { AnimazionePromozione } from '../animazioni/AnimazionePromozione';
import { titoloArgomento } from '../argomenti';
import type { Aggiorna } from '../useProgressi';

type Props = {
  materia: Materia;
  /** Stato prima e dopo la conclusione della serie. */
  stato: StatoMateria;
  dopo: StatoMateria;
  domande: string[];
  esiti: boolean[];
  preferenze: Preferenze;
  aggiorna: Aggiorna;
  onContinua: () => void;
};

/** Esito della serie, con animazione se riuscita, soluzioni e argomenti da ripassare. */
export function RisultatoSerie(props: Props) {
  const { materia, stato, dopo, domande, esiti, preferenze, aggiorna, onContinua } = props;
  const riuscita = dopo.divisione > stato.divisione;
  const corrette = esiti.filter(Boolean).length;
  const [animazione, setAnimazione] = useState(riuscita);
  // Se la serie fallisce lo stemma parte con le crepe aperte, che poi si richiudono.
  const [crepe, setCrepe] = useState(riuscita ? 0 : corrette);
  useEffect(() => {
    const attesa = setTimeout(() => setCrepe(0), 900);
    return () => clearTimeout(attesa);
  }, []);

  const esercizi = domande.map(esercizioDaId);
  const daRipassare = [...new Set(esercizi.filter((_, i) => !esiti[i]).map(({ argomento }) => argomento))];

  return (
    <>
      {animazione && (
        <AnimazionePromozione
          divisionePrima={stato.divisione}
          divisioneDopo={dopo.divisione}
          lp={lpMostrati(dopo)}
          simbolo={SIMBOLI[materia]}
          preferenze={preferenze}
          onPreferenze={(cambi) =>
            aggiorna((prima) => ({ ...prima, preferenze: { ...prima.preferenze, ...cambi } }))
          }
          onChiudi={() => setAnimazione(false)}
        />
      )}
      <div className="text-center">
        <Stemma divisione={dopo.divisione} simbolo={SIMBOLI[materia]} crepe={crepe} className="mx-auto mb-4 h-44" />
        {/* La key cambia quando l'animazione si chiude: il titolo si ricrea e riceve il focus. */}
        <TitoloConFocus key={String(animazione)} className="font-titolo text-5xl">
          {riuscita ? t('serie.riuscita', { rank: nomeRank(dopo.divisione) }) : t('serie.fallita')}
        </TitoloConFocus>
        <p className="my-3 text-lg">
          {t('serie.risultato', { corrette, rank: nomeRank(dopo.divisione), lp: lpMostrati(dopo) })}
        </p>
        {!riuscita && <p className="my-3">{t('serie.riprova')}</p>}
        <Pulsante onClick={onContinua}>{t('serie.continua')}</Pulsante>
      </div>

      {daRipassare.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-3 text-2xl font-bold">{t('gioca.ripassa')}</h2>
          <div className="flex flex-wrap gap-3">
            {daRipassare.map((argomento) => (
              <PulsanteLink key={argomento} aspetto="secondario" href={indirizzo.lezione(argomento)}>
                {titoloArgomento(argomento)}
              </PulsanteLink>
            ))}
          </div>
        </section>
      )}

      <section className="mt-8">
        <h2 className="mb-3 text-2xl font-bold">{t('serie.domande')}</h2>
        <ol className="space-y-4">
          {esercizi.map((esercizio, i) => (
            <li key={esercizio.id} className="rounded-riquadro border border-bordo bg-superficie p-4">
              <p className={`font-bold ${esiti[i] ? 'text-positivo' : 'text-negativo'}`}>
                {t(esiti[i] ? 'risposta.corretta' : 'risposta.errata')}
              </p>
              <TestoConFormule testo={esercizio.testo} />
              <h3 className="mt-3 font-bold">{t('risposta.soluzione')}</h3>
              <TestoConFormule testo={esercizio.soluzione} />
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
