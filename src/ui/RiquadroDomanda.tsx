import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import type { Esito } from '../domain/elo';
import type { Esercizio } from '../exercises';
import { verifica, type RispostaAttesa } from '../exercises/verifica';
import { t } from '../i18n';
import { CampoRisposta } from './CampoRisposta';
import { Disegno } from './Disegno';
import { Pulsante } from './Pulsante';
import { TestoConFormule } from './TestoConFormule';

type Props = {
  esercizio: Esercizio;
  /** Chiamata una sola volta, quando la domanda è conclusa. */
  onEsito: (esito: Esito) => void;
  /** Che cosa si vede dopo la risposta. Nel test non si vede nulla, nella serie solo l'esito. */
  dopo?: 'soluzione' | 'esito' | 'niente';
  /** Mostrato dopo l'esito, prima della soluzione. */
  riepilogo?: ReactNode;
  /** Pulsanti mostrati dopo la soluzione. */
  azioni?: ReactNode;
};

/**
 * Domanda, risposta e soluzione: la usano mini-verifica, allenamento e classificata.
 * Va usata con key={esercizio.id}: cambiando la key React crea un componente nuovo, con lo stato iniziale.
 */
export function RiquadroDomanda({ esercizio, onEsito, dopo = 'soluzione', riepilogo, azioni }: Props) {
  const [risposta, setRisposta] = useState('');
  const [avviso, setAvviso] = useState<string | null>(null);
  const [formaGiaSegnalata, setFormaGiaSegnalata] = useState(false);
  const [esito, setEsito] = useState<Esito | null>(null);
  const titoloEsito = useRef<HTMLHeadingElement>(null);

  // Dopo la risposta il campo sparisce: il focus va sull'esito, così tastiera e screen reader non si perdono.
  useEffect(() => {
    if (esito) titoloEsito.current?.focus();
  }, [esito]);

  function concludi(nuovo: Esito) {
    setAvviso(null);
    if (dopo !== 'niente') setEsito(nuovo);
    onEsito(nuovo);
  }

  function conferma(data: string) {
    setRisposta(data);
    const risultato = verifica(esercizio.risposta, data);
    if (risultato.esito === 'non-interpretabile') {
      setAvviso(t(`risposta.motivo.${risultato.motivo}`));
    } else if (risultato.esito === 'forma-sbagliata' && !formaGiaSegnalata) {
      setFormaGiaSegnalata(true);
      setAvviso(t('risposta.formaSbagliata', { aiuto: aiutoForma(esercizio.risposta) }));
    } else {
      concludi(risultato.esito === 'corretta' ? 'corretta' : 'errata');
    }
  }

  function cambiaRisposta(nuova: string) {
    // Una segnalazione in ritardo dello stesso testo non deve cancellare l'avviso appena mostrato.
    if (nuova === risposta) return;
    setRisposta(nuova);
    setAvviso(null);
  }

  return (
    <section data-esercizio={esercizio.id} className="rounded-riquadro border border-bordo bg-superficie p-4 sm:p-6">
      <div className="text-lg">
        <TestoConFormule testo={esercizio.testo} />
      </div>
      {esercizio.figura && <Disegno figura={esercizio.figura} />}

      {esito === null ? (
        <>
          {esercizio.risposta.modo === 'scelta' ? (
            <Opzioni opzioni={esercizio.risposta.opzioni} scelta={risposta} onScelta={cambiaRisposta} />
          ) : (
            <CampoRisposta attesa={esercizio.risposta} onCambia={cambiaRisposta} onInvio={conferma} />
          )}
          <p role="status" className="min-h-6 py-2 text-accento">
            {avviso}
          </p>
          <div className="flex flex-wrap gap-3">
            <Pulsante onClick={() => conferma(risposta)} className="grow sm:grow-0">
              {t('risposta.conferma')}
            </Pulsante>
            <Pulsante aspetto="secondario" onClick={() => concludi('non-lo-so')} className="grow sm:grow-0">
              {t('risposta.nonLoSo')}
            </Pulsante>
          </div>
        </>
      ) : (
        <>
          <h2 ref={titoloEsito} tabIndex={-1} className={`text-2xl font-bold outline-none ${COLORE_ESITO[esito]}`}>
            {t(esito === 'non-lo-so' && dopo === 'esito' ? 'risposta.nonLoSo' : TESTO_ESITO[esito])}
          </h2>
          {riepilogo}
          {dopo === 'soluzione' && (
            <>
              <h3 className="mt-4 font-bold">{t('risposta.soluzione')}</h3>
              <TestoConFormule testo={esercizio.soluzione} />
            </>
          )}
          {azioni && <div className="mt-5 flex flex-wrap gap-3">{azioni}</div>}
        </>
      )}
    </section>
  );
}

const aiutoForma = (attesa: RispostaAttesa) =>
  t(`risposta.forma.${attesa.modo === 'forma' ? attesa.forma.tipo : 'numero'}`);

const TESTO_ESITO = {
  corretta: 'risposta.corretta',
  errata: 'risposta.errata',
  'non-lo-so': 'risposta.nonLoSo.esito',
} as const;

const COLORE_ESITO: Record<Esito, string> = {
  corretta: 'text-positivo',
  errata: 'text-negativo',
  'non-lo-so': 'text-testo',
};

function Opzioni({
  opzioni,
  scelta,
  onScelta,
}: {
  opzioni: string[];
  scelta: string;
  onScelta: (indice: string) => void;
}) {
  const gruppo = useId();
  return (
    <fieldset className="mt-3 grid gap-2">
      <legend className="sr-only">{t('risposta.scegli')}</legend>
      {opzioni.map((opzione, i) => (
        <label
          key={opzione}
          className="flex min-h-12 cursor-pointer items-center gap-3 rounded-riquadro border border-bordo px-4 has-checked:border-accento has-checked:bg-rilievo"
        >
          <input
            type="radio"
            name={gruppo}
            checked={scelta === String(i)}
            onChange={() => onScelta(String(i))}
            className="size-5 accent-accento"
          />
          {opzione}
        </label>
      ))}
    </fieldset>
  );
}
