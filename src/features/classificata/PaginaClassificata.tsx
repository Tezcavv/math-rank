import { useEffect, useState, type Dispatch, type SetStateAction } from 'react';
import type { Esito } from '../../domain/elo';
import { lpMostrati, type StatoMateria } from '../../domain/rank';
import { candidatiPer, esercizioDaId } from '../../exercises';
import { t } from '../../i18n';
import { BarraLp } from '../../ui/BarraLp';
import { indirizzo } from '../../ui/navigazione';
import { Pulsante, PulsanteLink } from '../../ui/Pulsante';
import { nomeRank } from '../../ui/rank';
import { RiquadroDomanda } from '../../ui/RiquadroDomanda';
import { Stemma } from '../../ui/Stemma';
import { ARGOMENTI, titoloArgomento } from '../argomenti';
import { apriDomanda, nuovaPartita, rispondi, type Partita } from './partita';

const CANDIDATI = candidatiPer(ARGOMENTI.filter(({ materia }) => materia === 'algebra').map(({ id }) => id));

type Props = { partita: Partita; setPartita: Dispatch<SetStateAction<Partita>> };
/** Domanda appena conclusa, da tenere sullo schermo finché non si passa alla prossima. */
type Conclusa = { esercizio: string; esito: Esito; prima: StatoMateria };

export default function PaginaClassificata({ partita, setPartita }: Props) {
  const [conclusa, setConclusa] = useState<Conclusa | null>(null);
  const { stato, domanda } = partita;

  useEffect(() => {
    if (!conclusa) setPartita((attuale) => apriDomanda(attuale, CANDIDATI, Math.random, Date.now()));
  }, [conclusa, setPartita]);

  const idEsercizio = conclusa?.esercizio ?? domanda?.esercizio;
  const esercizio = idEsercizio ? esercizioDaId(idEsercizio) : null;

  function registra(esito: Esito) {
    if (!domanda) return;
    setConclusa({ esercizio: domanda.esercizio, esito, prima: stato });
    setPartita(rispondi(partita, esito, Date.now()));
  }

  return (
    <>
      <h1 className="font-titolo text-5xl">{t('classificata.titolo')}</h1>
      <div className="my-5 flex items-center gap-4">
        <Stemma divisione={stato.divisione} simbolo="x" className="h-24 shrink-0" />
        <div className="grow">
          <p className="text-tenue">{t('materia.algebra')}</p>
          <p className="mb-2 flex justify-between gap-2 text-xl font-bold tabular-nums">
            <span>{nomeRank(stato.divisione)}</span>
            <span>{t('rank.lp', { lp: lpMostrati(stato) })}</span>
          </p>
          <BarraLp stato={stato} />
        </div>
      </div>

      {esercizio && (
        <RiquadroDomanda
          key={esercizio.id}
          esercizio={esercizio}
          onEsito={registra}
          riepilogo={
            conclusa && <Riepilogo conclusa={conclusa} dopo={stato} argomento={esercizio.argomento} />
          }
          azioni={<Pulsante onClick={() => setConclusa(null)}>{t('classificata.avanti')}</Pulsante>}
        />
      )}
      {!esercizio && stato.serie && (
        <section className="rounded-riquadro border border-accento bg-superficie p-6">
          <p className="mb-4 text-lg">{t('classificata.serie', { rank: nomeRank(stato.divisione) })}</p>
          <Pulsante onClick={() => setPartita(apriDomanda(nuovaPartita(), CANDIDATI, Math.random, Date.now()))}>
            {t('classificata.ricomincia')}
          </Pulsante>
        </section>
      )}
      <p className="mt-4 text-sm text-tenue">{t('classificata.provvisorio')}</p>
    </>
  );
}

function Riepilogo({ conclusa, dopo, argomento }: { conclusa: Conclusa; dopo: StatoMateria; argomento: string }) {
  const { prima, esito } = conclusa;
  const punti = dopo.elo - prima.elo;
  const variazione = punti < 0 ? `−${-punti}` : `+${punti}`;
  const cambio = dopo.divisione - prima.divisione;
  return (
    <>
      <p className="text-xl font-bold tabular-nums">{t('classificata.variazione', { variazione })}</p>
      {cambio !== 0 && (
        <p>{t(cambio > 0 ? 'classificata.salita' : 'classificata.discesa', { rank: nomeRank(dopo.divisione) })}</p>
      )}
      {esito !== 'corretta' && (
        <p className="mt-3 flex flex-wrap items-center gap-3">
          {t('classificata.ripassa')}
          <PulsanteLink aspetto="secondario" href={indirizzo.lezione(argomento)}>
            {titoloArgomento(argomento)}
          </PulsanteLink>
        </p>
      )}
    </>
  );
}
