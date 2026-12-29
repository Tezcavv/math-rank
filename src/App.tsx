import { lazy, Suspense, useEffect, useState } from 'react';
import { disponibile, trovaArgomento } from './features/argomenti';
import { nuovaPartita, type Partita } from './features/classificata/partita';
import { PaginaHome } from './features/home/PaginaHome';
import { t } from './i18n';
import { indirizzo, leggiPagina, useIndirizzo, type Pagina } from './ui/navigazione';

// Le pagine con gli esercizi si scaricano quando si aprono: il primo caricamento resta leggero.
const PaginaLezione = lazy(() => import('./features/lezione/PaginaLezione'));
const PaginaAllenamento = lazy(() => import('./features/allenamento/PaginaAllenamento'));
const PaginaClassificata = lazy(() => import('./features/classificata/PaginaClassificata'));

export function App() {
  const hash = useIndirizzo();
  const pagina = leggiPagina(hash);
  // Per ora i progressi vivono solo in memoria: il salvataggio sul dispositivo è il punto 5.
  const [partita, setPartita] = useState<Partita>(nuovaPartita);

  // Graffe necessarie: scrollTo può restituire una Promise, che React scambierebbe per la funzione di pulizia.
  useEffect(() => {
    scrollTo(0, 0);
  }, [hash]);

  return (
    <div className="mx-auto max-w-2xl px-4 py-6 pb-[45vh]">
      {pagina.nome !== 'home' && (
        <nav className="mb-6">
          <a href={indirizzo.home} className="inline-flex min-h-11 items-center">
            {t('nav.home')}
          </a>
        </nav>
      )}
      <main>
        <Suspense fallback={<p role="status">{t('nav.caricamento')}</p>}>
          {contenuto(pagina, partita, setPartita)}
        </Suspense>
      </main>
    </div>
  );
}

function contenuto(
  pagina: Pagina,
  partita: Partita,
  setPartita: React.Dispatch<React.SetStateAction<Partita>>,
) {
  if (pagina.nome === 'home') return <PaginaHome stato={partita.stato} />;
  if (pagina.nome === 'classificata') return <PaginaClassificata partita={partita} setPartita={setPartita} />;
  if (pagina.nome !== 'non-trovata') {
    const argomento = trovaArgomento(pagina.argomento);
    if (argomento && disponibile(argomento)) {
      return pagina.nome === 'lezione' ? (
        <PaginaLezione key={argomento.id} argomento={argomento} />
      ) : (
        <PaginaAllenamento key={argomento.id} argomento={argomento.id} />
      );
    }
  }
  return <p>{t('nav.nonTrovata')}</p>;
}
