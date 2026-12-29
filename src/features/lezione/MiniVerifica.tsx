import { useState } from 'react';
import { aggiornaPadronanza } from '../../domain/progressi';
import { candidatiPer, nuovoEsercizio, type Esercizio } from '../../exercises';
import { t } from '../../i18n';
import { Pulsante } from '../../ui/Pulsante';
import { RiquadroDomanda } from '../../ui/RiquadroDomanda';
import type { Aggiorna } from '../useProgressi';

const DOMANDE = 3;

/** Tre domande di difficoltà crescente, sui tipi di esercizio più semplici dell'argomento. */
function nuoveDomande(argomento: string): Esercizio[] {
  const generatori = candidatiPer([argomento]).sort((a, b) => a.elo - b.elo);
  return Array.from({ length: DOMANDE }, (_, i) =>
    nuovoEsercizio(generatori[Math.min(i, generatori.length - 1)]!.generatore, [], Math.random),
  );
}

export function MiniVerifica({ argomento, aggiorna }: { argomento: string; aggiorna: Aggiorna }) {
  const [domande, setDomande] = useState<Esercizio[] | null>(null);
  const [indice, setIndice] = useState(0);
  const [corrette, setCorrette] = useState(0);

  function inizia() {
    setDomande(nuoveDomande(argomento));
    setIndice(0);
    setCorrette(0);
  }

  const domanda = domande?.[indice];
  return (
    <section>
      <h2>{t('lezione.verifica.titolo')}</h2>
      {!domande && (
        <>
          <p>{t('lezione.verifica.testo')}</p>
          <Pulsante onClick={inizia}>{t('lezione.verifica.titolo')}</Pulsante>
        </>
      )}
      {domanda && (
        <>
          <p>{t('lezione.verifica.avanzamento', { numero: indice + 1, totale: DOMANDE })}</p>
          <RiquadroDomanda
            key={domanda.id}
            esercizio={domanda}
            onEsito={(esito) => {
              if (esito === 'corretta') setCorrette(corrette + 1);
              aggiorna((prima) => aggiornaPadronanza(prima, argomento, esito));
            }}
            azioni={<Pulsante onClick={() => setIndice(indice + 1)}>{t('lezione.verifica.avanti')}</Pulsante>}
          />
        </>
      )}
      {domande && !domanda && (
        <>
          <p role="status">{t('lezione.verifica.esito', { corrette, totale: DOMANDE })}</p>
          <Pulsante aspetto="secondario" onClick={inizia}>
            {t('lezione.verifica.ripeti')}
          </Pulsante>
        </>
      )}
    </section>
  );
}
