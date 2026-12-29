import { Component, type ReactNode } from 'react';
import { t } from '../i18n';
import { Avviso } from './Avviso';
import { Pulsante } from './Pulsante';

/**
 * Mostra un avviso se una pagina non si può disegnare, di solito perché un suo file non si è scaricato.
 * Senza, React toglierebbe tutto dallo schermo. È una classe perché per questo caso non esiste un hook.
 */
export class ConfineErrori extends Component<{ children: ReactNode }, { fallito: boolean }> {
  override state = { fallito: false };

  static getDerivedStateFromError() {
    return { fallito: true };
  }

  override render() {
    if (!this.state.fallito) return this.props.children;
    return (
      <Avviso titolo={t('errore.titolo')} testo={t('errore.testo')}>
        <Pulsante onClick={() => location.reload()}>{t('salvataggio.ricarica')}</Pulsante>
      </Avviso>
    );
  }
}
