import { useEffect, useState } from 'react';
import { GIOCO } from '../../domain/config';
import type { Esito } from '../../domain/elo';
import {
  aggiornaPadronanza,
  conMateria,
  type Materia,
  type Progressi,
  type ProgressiMateria,
} from '../../domain/progressi';
import { lpMostrati, type StatoMateria } from '../../domain/rank';
import { serieGiocabile } from '../../domain/serie';
import { candidatiPer, esercizioDaId } from '../../exercises';
import { t } from '../../i18n';
import { BarraLp } from '../../ui/BarraLp';
import { SIMBOLI } from '../../ui/materie';
import { indirizzo } from '../../ui/navigazione';
import { Pulsante, PulsanteLink } from '../../ui/Pulsante';
import { nomeRank } from '../../ui/rank';
import { RiquadroDomanda } from '../../ui/RiquadroDomanda';
import { Stemma } from '../../ui/Stemma';
import { TitoloConFocus } from '../../ui/TitoloConFocus';
import { suonaDivisione } from '../animazioni/suoni';
import { argomentiDi, ingressoDi, titoloArgomento } from '../argomenti';
import type { Aggiorna } from '../useProgressi';
import { apriDomanda, modoAttuale, rispondi, type Catalogo, type Modo } from './flusso';
import { RisultatoSerie } from './RisultatoSerie';

/** Domanda appena conclusa, da tenere sullo schermo finché non si va avanti. */
type Conclusa = { esercizio: string; esito: Esito; modo: Modo; prima: ProgressiMateria };
/** Stato prima dell'ultima risposta della serie. */
type SerieFinita = { stato: StatoMateria; domande: string[]; esiti: boolean[] };

function creaCatalogo(materia: Materia): Catalogo {
  const argomenti = argomentiDi(materia);
  const ids = argomenti.map(({ id }) => id);
  return {
    candidati: candidatiPer(ids),
    candidatiSerie: candidatiPer(ids, true),
    argomenti: argomenti.map((argomento) => ({
      id: argomento.id,
      ingresso: ingressoDi(argomento),
      finale: argomento.finale ?? false,
    })),
  };
}
const CATALOGHI: Record<Materia, Catalogo> = {
  numeri: creaCatalogo('numeri'),
  algebra: creaCatalogo('algebra'),
};

type Props = { materia: Materia; progressi: Progressi; aggiorna: Aggiorna };

/** Test iniziale, classificata e serie di promozione di una materia. */
export default function PaginaGioca({ materia, progressi, aggiorna }: Props) {
  const [conclusa, setConclusa] = useState<Conclusa | null>(null);
  const [testFinito, setTestFinito] = useState(false);
  const [serieFinita, setSerieFinita] = useState<SerieFinita | null>(null);
  const attuali = progressi.materie[materia];
  const { stato, test, domanda } = attuali;

  function apri() {
    const contesto = { catalogo: CATALOGHI[materia], casuale: Math.random, adesso: Date.now() };
    aggiorna((prima) => conMateria(prima, materia, apriDomanda(prima.materie[materia], contesto)));
  }

  // Test e serie iniziano con un pulsante; poi, e nella classificata, la domanda successiva si apre da sola.
  const serieIniziata = stato?.serie ? stato.serie.domande.length > 0 : true;
  const daAprire = !domanda && !conclusa && !testFinito && !serieFinita && (stato ? serieIniziata : test !== null);
  useEffect(() => {
    if (daAprire) apri();
  });

  function registra(esito: Esito) {
    if (!domanda) return;
    const modo = modoAttuale(attuali);
    const { argomento } = esercizioDaId(domanda.esercizio);
    const dopo = rispondi(attuali, esito, Date.now());
    aggiorna((prima) => {
      const nuovi = conMateria(prima, materia, dopo);
      return modo === 'test' ? nuovi : aggiornaPadronanza(nuovi, argomento, esito);
    });

    if (modo !== 'test') setConclusa({ esercizio: domanda.esercizio, esito, modo, prima: attuali });
    else if (dopo.stato) {
      setTestFinito(true);
      // Da qui ci sono progressi da proteggere: si chiede al browser di non eliminarli per fare spazio.
      void navigator.storage?.persist?.();
    }
    const salita = modo === 'classificata' && dopo.stato!.divisione > stato!.divisione;
    if (salita && progressi.preferenze.audio) suonaDivisione();
  }

  function avanti() {
    if (conclusa?.modo === 'serie' && !stato!.serie) {
      const prima = conclusa.prima.stato!;
      setSerieFinita({
        stato: prima,
        domande: prima.serie!.domande,
        esiti: [...prima.serie!.esiti, conclusa.esito === 'corretta'],
      });
    }
    setConclusa(null);
    // Su telefono la soluzione può essere lunga: la schermata nuova si guarda dall'inizio.
    scrollTo(0, 0);
  }

  if (serieFinita) {
    return (
      <RisultatoSerie
        materia={materia}
        {...serieFinita}
        dopo={stato!}
        preferenze={progressi.preferenze}
        aggiorna={aggiorna}
        onContinua={() => setSerieFinita(null)}
      />
    );
  }
  if (testFinito) return <RisultatoTest materia={materia} stato={stato!} onContinua={() => setTestFinito(false)} />;
  if (!stato && !test) return <InizioTest materia={materia} onInizia={apri} />;

  const esercizio = conclusa ? esercizioDaId(conclusa.esercizio) : domanda && esercizioDaId(domanda.esercizio);
  const modo = conclusa?.modo ?? modoAttuale(attuali);
  if (stato?.serie && !esercizio) return <InizioSerie materia={materia} stato={stato} onInizia={apri} />;

  // Durante la serie, dopo l'ultima risposta, lo stato è già quello finale: si mostra ancora quello di prima.
  const mostrato = modo === 'serie' && conclusa ? conclusa.prima.stato! : stato;
  const salita = modo === 'classificata' && !!conclusa && stato!.divisione > conclusa.prima.stato!.divisione;
  const esitiSerie = [
    ...(mostrato?.serie?.esiti ?? []),
    ...(modo === 'serie' && conclusa ? [conclusa.esito === 'corretta'] : []),
  ];
  const correnteSerie = esitiSerie.length + (conclusa ? 0 : 1);

  return (
    <>
      <p className="text-tenue">{t(`materia.${materia}`)}</p>
      <h1 className="font-titolo text-5xl">
        {t(modo === 'test' ? 'test.titolo' : modo === 'serie' ? 'serie.titolo' : 'home.gioca')}
      </h1>
      {mostrato ? (
        <div className="my-5 flex items-center gap-4">
          <Stemma
            key={salita ? mostrato.divisione : 'fermo'}
            divisione={mostrato.divisione}
            simbolo={SIMBOLI[materia]}
            crepe={esitiSerie.filter(Boolean).length}
            className={`h-24 shrink-0 ${salita ? 'sale-divisione' : ''}`}
          />
          <div className="grow">
            <p className="mb-2 flex justify-between gap-2 text-xl font-bold tabular-nums">
              <span>{nomeRank(mostrato.divisione)}</span>
              <span>{t('rank.lp', { lp: lpMostrati(mostrato) })}</span>
            </p>
            <BarraLp stato={mostrato} />
            {modo === 'serie' && (
              <p className="mt-2">
                {t('serie.avanzamento', { numero: correnteSerie })}.{' '}
                {t('serie.esiti', { corrette: esitiSerie.filter(Boolean).length, date: esitiSerie.length })}
              </p>
            )}
          </div>
        </div>
      ) : (
        <p className="my-4">
          {t('test.avanzamento', {
            numero: (test?.esiti.length ?? 0) + 1,
            minimo: GIOCO.test.domandeMinime,
            massimo: GIOCO.test.domandeMassime,
          })}
        </p>
      )}

      {esercizio && (
        <RiquadroDomanda
          key={esercizio.id}
          esercizio={esercizio}
          onEsito={registra}
          dopo={modo === 'test' ? 'niente' : modo === 'serie' ? 'esito' : 'soluzione'}
          riepilogo={
            modo === 'classificata' &&
            conclusa && <Riepilogo conclusa={conclusa} dopo={stato!} argomento={esercizio.argomento} />
          }
          azioni={
            <Pulsante onClick={avanti}>
              {t(modo === 'serie' && !stato!.serie ? 'serie.risultati' : 'gioca.prossima')}
            </Pulsante>
          }
        />
      )}
    </>
  );
}

function Riepilogo({ conclusa, dopo, argomento }: { conclusa: Conclusa; dopo: StatoMateria; argomento: string }) {
  const prima = conclusa.prima.stato!;
  const punti = dopo.elo - prima.elo;
  const variazione = punti < 0 ? `−${-punti}` : `+${punti}`;
  const cambio = dopo.divisione - prima.divisione;
  return (
    <>
      <p className="text-xl font-bold tabular-nums">{t('gioca.variazione', { variazione })}</p>
      {cambio !== 0 && <p>{t(cambio > 0 ? 'gioca.salita' : 'gioca.discesa', { rank: nomeRank(dopo.divisione) })}</p>}
      {conclusa.esito !== 'corretta' && (
        <p className="mt-3 flex flex-wrap items-center gap-3">
          {t('gioca.ripassa')}
          <PulsanteLink aspetto="secondario" href={indirizzo.lezione(argomento)}>
            {titoloArgomento(argomento)}
          </PulsanteLink>
        </p>
      )}
    </>
  );
}

function InizioTest({ materia, onInizia }: { materia: Materia; onInizia: () => void }) {
  return (
    <>
      <p className="text-tenue">{t(`materia.${materia}`)}</p>
      <h1 className="font-titolo text-5xl">{t('test.titolo')}</h1>
      <p className="my-4 text-lg">{t('test.spiegazione')}</p>
      <p className="my-4">{t('test.nonLoSo')}</p>
      <Pulsante onClick={onInizia}>{t('test.inizia')}</Pulsante>
    </>
  );
}

function RisultatoTest({ materia, stato, onContinua }: { materia: Materia; stato: StatoMateria; onContinua: () => void }) {
  return (
    <div className="text-center">
      <TitoloConFocus className="text-2xl font-bold">{t('test.risultato')}</TitoloConFocus>
      <Stemma divisione={stato.divisione} simbolo={SIMBOLI[materia]} className="appare mx-auto my-6 h-56" />
      <p role="status" className="font-titolo text-6xl">
        {nomeRank(stato.divisione)}
      </p>
      <p className="text-lg font-bold">{t('rank.lp', { lp: lpMostrati(stato) })}</p>
      <p className="my-5">{t('test.risultato.testo')}</p>
      <div className="flex flex-wrap justify-center gap-3">
        <Pulsante onClick={onContinua}>{t('test.gioca')}</Pulsante>
        <PulsanteLink aspetto="secondario" href={indirizzo.mappa(materia)}>
          {t('home.mappa')}
        </PulsanteLink>
      </div>
    </div>
  );
}

function InizioSerie({ materia, stato, onInizia }: { materia: Materia; stato: StatoMateria; onInizia: () => void }) {
  const giocabile = serieGiocabile(stato.divisione);
  const rank = nomeRank(stato.divisione);
  return (
    <div className="text-center">
      <p className="text-tenue">{t(`materia.${materia}`)}</p>
      <TitoloConFocus className="font-titolo text-5xl">
        {t(giocabile ? 'serie.titolo' : 'serie.inArrivo.titolo')}
      </TitoloConFocus>
      <Stemma divisione={stato.divisione} simbolo={SIMBOLI[materia]} className="mx-auto my-6 h-44" />
      {giocabile ? (
        <>
          <p className="my-4 text-lg">{t('serie.spiegazione', { rank, prossimo: nomeRank(stato.divisione + 1) })}</p>
          <p className="my-4">{t('serie.regole')}</p>
          <Pulsante onClick={onInizia}>{t('serie.inizia')}</Pulsante>
        </>
      ) : (
        <>
          <p className="my-4">{t('serie.inArrivo.testo', { rank })}</p>
          <PulsanteLink href={indirizzo.mappa(materia)}>{t('home.mappa')}</PulsanteLink>
        </>
      )}
    </div>
  );
}
