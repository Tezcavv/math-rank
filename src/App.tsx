import { lazy, Suspense, useEffect } from 'react';
import type { Preferenze, Progressi } from './domain/progressi';
import { useEffettiRidotti } from './features/animazioni/effetti';
import { disponibile, trovaArgomento } from './features/argomenti';
import { PaginaHome } from './features/home/PaginaHome';
import { PaginaMappa } from './features/mappa/PaginaMappa';
import { useProgressi, type Aggiorna, type StatoSalvataggio } from './features/useProgressi';
import { t } from './i18n';
import type { Archivio } from './storage/archivio';
import { Avviso } from './ui/Avviso';
import { ConfineErrori } from './ui/ConfineErrori';
import { indirizzo, leggiPagina, useIndirizzo, type Pagina } from './ui/navigazione';
import { Pulsante } from './ui/Pulsante';
import { scaricaFile } from './ui/scaricaFile';

// Queste pagine si scaricano quando si aprono: il primo caricamento resta leggero.
const PaginaLezione = lazy(() => import('./features/lezione/PaginaLezione'));
const PaginaAllenamento = lazy(() => import('./features/allenamento/PaginaAllenamento'));
const PaginaGioca = lazy(() => import('./features/gioco/PaginaGioca'));
const PaginaProfilo = lazy(() => import('./features/profilo/PaginaProfilo'));

export function App({ archivio }: { archivio: Archivio }) {
  const hash = useIndirizzo();
  const [salvataggio, aggiorna] = useProgressi(archivio);

  // Graffe necessarie: scrollTo può restituire una Promise, che React scambierebbe per la funzione di pulizia.
  useEffect(() => {
    scrollTo(0, 0);
  }, [hash]);

  return (
    <div className="mx-auto max-w-2xl px-4 pt-3 pb-[45vh]">
      <nav aria-label={t('nav.principale')} className="mb-6 flex justify-between">
        <a href={indirizzo.home} className="inline-flex min-h-11 items-center">
          {t('nav.home')}
        </a>
        <a href={indirizzo.profilo} className="inline-flex min-h-11 items-center">
          {t('nav.profilo')}
        </a>
      </nav>
      <main>
        {/* Con key={hash} l'avviso di errore sparisce quando si passa a un'altra pagina. */}
        <ConfineErrori key={hash}>
          <Suspense fallback={<Caricamento />}>
            <Contenuto salvataggio={salvataggio} aggiorna={aggiorna} pagina={leggiPagina(hash)} />
          </Suspense>
        </ConfineErrori>
      </main>
    </div>
  );
}

const Caricamento = () => <p role="status">{t('nav.caricamento')}</p>;

function Contenuto({ salvataggio, aggiorna, pagina }: { salvataggio: StatoSalvataggio; aggiorna: Aggiorna; pagina: Pagina }) {
  const ricarica = <Pulsante onClick={() => location.reload()}>{t('salvataggio.ricarica')}</Pulsante>;
  switch (salvataggio.tipo) {
    case 'caricamento':
      return <Caricamento />;
    case 'altra-scheda':
      return (
        <Avviso titolo={t('salvataggio.altraScheda.titolo')} testo={t('salvataggio.altraScheda.testo')}>
          {ricarica}
        </Avviso>
      );
    case 'illeggibile': {
      const copia = () => scaricaFile('copia-progressi.json', JSON.stringify(salvataggio.grezzi, null, 2));
      return (
        <Avviso titolo={t('salvataggio.illeggibile.titolo')} testo={t(`salvataggio.illeggibile.${salvataggio.motivo}`)}>
          <div className="flex flex-wrap gap-3">
            {ricarica}
            <Pulsante aspetto="secondario" onClick={copia}>
              {t('salvataggio.scaricaCopia')}
            </Pulsante>
          </div>
        </Avviso>
      );
    }
    case 'pronto':
      return (
        <>
          <ApplicaEffetti preferenze={salvataggio.progressi.preferenze} />
          {salvataggio.salvataggioFallito && (
            <p role="alert" className="mb-5 border-l-4 border-negativo pl-3">
              {t('salvataggio.fallito')}
            </p>
          )}
          <PaginaRichiesta pagina={pagina} progressi={salvataggio.progressi} aggiorna={aggiorna} />
        </>
      );
  }
}

/** Comunica al CSS se ridurre le animazioni. */
function ApplicaEffetti({ preferenze }: { preferenze: Preferenze }) {
  const ridotti = useEffettiRidotti(preferenze);
  useEffect(() => {
    document.documentElement.dataset['effetti'] = ridotti ? 'ridotti' : 'completi';
  }, [ridotti]);
  return null;
}

function PaginaRichiesta({ pagina, progressi, aggiorna }: { pagina: Pagina; progressi: Progressi; aggiorna: Aggiorna }) {
  switch (pagina.nome) {
    case 'home':
      return <PaginaHome progressi={progressi} />;
    case 'profilo':
      return <PaginaProfilo progressi={progressi} aggiorna={aggiorna} />;
    case 'mappa':
      return <PaginaMappa materia={pagina.materia} progressi={progressi} />;
    case 'gioca':
      return <PaginaGioca key={pagina.materia} materia={pagina.materia} progressi={progressi} aggiorna={aggiorna} />;
    case 'lezione':
    case 'allenamento': {
      const argomento = trovaArgomento(pagina.argomento);
      if (!argomento || !disponibile(argomento)) break;
      return pagina.nome === 'lezione' ? (
        <PaginaLezione key={argomento.id} argomento={argomento} aggiorna={aggiorna} />
      ) : (
        <PaginaAllenamento key={argomento.id} argomento={argomento.id} aggiorna={aggiorna} />
      );
    }
  }
  return <p>{t('nav.nonTrovata')}</p>;
}
