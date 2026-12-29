import { useEffect, useRef, useState } from 'react';
import { rankDi } from '../../domain/rank';
import type { Preferenze } from '../../domain/progressi';
import { t } from '../../i18n';
import { Pulsante } from '../../ui/Pulsante';
import { nomeRank } from '../../ui/rank';
import { aspettoDi } from './colori';
import { useEffettiRidotti } from './effetti';
import { ScenaPromozione } from './ScenaPromozione';
import { fermaSuoni, suonaPromozione } from './suoni';

type Props = {
  divisionePrima: number;
  divisioneDopo: number;
  lp: number;
  simbolo: string;
  preferenze: Preferenze;
  onPreferenze: (cambi: Partial<Preferenze>) => void;
  onChiudi: () => void;
};

/** Animazione di promozione a tutto schermo. Si può saltare, silenziare e ridurre. */
export function AnimazionePromozione(props: Props) {
  const { divisionePrima, divisioneDopo, lp, simbolo, preferenze, onPreferenze, onChiudi } = props;
  const ridotti = useEffettiRidotti(preferenze);
  const finestra = useRef<HTMLDialogElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const scena = useRef<ScenaPromozione | null>(null);
  const [nuovoRank, setNuovoRank] = useState(false);
  const [finita, setFinita] = useState(false);
  const conAudio = useRef(preferenze.audio);

  // showModal blocca il resto della pagina e tiene il focus dentro la finestra.
  useEffect(() => {
    finestra.current?.showModal();
  }, []);

  // La scena riparte se si cambia il livello degli effetti.
  useEffect(() => {
    const attuale = new ScenaPromozione(canvas.current!, {
      prima: aspettoDi(rankDi(divisionePrima)),
      dopo: aspettoDi(rankDi(divisioneDopo)),
      simbolo,
      ridotti,
      onNuovoRank: () => setNuovoRank(true),
      onFine: () => setFinita(true),
    });
    scena.current = attuale;
    attuale.avvia();
    if (conAudio.current) suonaPromozione(ridotti);
    return () => {
      attuale.distruggi();
      fermaSuoni();
    };
  }, [divisionePrima, divisioneDopo, simbolo, ridotti]);

  function avanti() {
    if (finita) return onChiudi();
    fermaSuoni();
    scena.current?.salta();
  }

  function cambiaAudio() {
    conAudio.current = !preferenze.audio;
    if (preferenze.audio) fermaSuoni();
    onPreferenze({ audio: !preferenze.audio });
  }

  return (
    <dialog
      ref={finestra}
      aria-label={t('promozione.titolo')}
      onCancel={(evento) => {
        // Esc prima salta l'animazione e poi chiude, come il pulsante.
        evento.preventDefault();
        avanti();
      }}
      className="m-0 h-dvh max-h-none w-dvw max-w-none bg-sfondo text-testo"
    >
      <div className="flex h-full flex-col">
        <canvas ref={canvas} aria-hidden="true" className="min-h-0 w-full grow" />
        <div className="absolute inset-x-0 bottom-0 flex flex-col items-center gap-3 p-4 pb-6 text-center">
          <div aria-live="polite">
            <p className={`font-bold ${nuovoRank ? '' : 'invisible'}`}>{t('promozione.titolo')}</p>
            <p key={String(nuovoRank)} className={`font-titolo text-7xl ${nuovoRank ? 'text-accento appare' : ''}`}>
              {nomeRank(nuovoRank ? divisioneDopo : divisionePrima)}
            </p>
            <p className="text-lg font-bold tabular-nums">{nuovoRank ? t('rank.lp', { lp }) : t('rank.lp', { lp: 100 })}</p>
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            <Pulsante onClick={avanti}>{t(finita ? 'promozione.continua' : 'promozione.salta')}</Pulsante>
            <Pulsante aspetto="secondario" onClick={cambiaAudio}>
              {t(preferenze.audio ? 'preferenze.audio.si' : 'preferenze.audio.no')}
            </Pulsante>
            {!finita && !ridotti && (
              <Pulsante aspetto="secondario" onClick={() => onPreferenze({ effetti: 'ridotti' })}>
                {t('promozione.riduci')}
              </Pulsante>
            )}
          </div>
        </div>
      </div>
    </dialog>
  );
}
