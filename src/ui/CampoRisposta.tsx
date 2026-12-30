import { MathfieldElement, type VirtualKeyboardLayout } from 'mathlive';
import 'mathlive/fonts.css';
import { useEffect, useRef } from 'react';
import { incognite, leggi, PI_GRECO } from '../exercises/verifica/espressione';
import { chiedeEsponente, type RispostaAttesa } from '../exercises/verifica';
import { t } from '../i18n';

// Font e suoni non si cercano in rete: i font arrivano dal CSS importato qui sopra.
MathfieldElement.fontsDirectory = null;
MathfieldElement.soundsDirectory = null;
MathfieldElement.locale = 'it';
MathfieldElement.decimalSeparator = ',';

/** Tasti comuni, più una riga con lettere e disuguaglianze quando la risposta le richiede. */
function tastiera(attesa: RispostaAttesa): VirtualKeyboardLayout {
  return {
    label: '123',
    tooltip: t('tastiera.titolo'),
    rows: [
      ['7', '8', '9', { latex: '\\frac{#@}{#0}', class: 'small' }, '(', ')', '[left]', '[right]'],
      ['4', '5', '6', { latex: '\\cdot', label: '·' }, ':', '=', { latex: '\\sqrt{#0}', class: 'small' }, { latex: '#@^{#0}', class: 'small' }],
      ['1', '2', '3', '-', '+', ';', { latex: '\\%', label: '%' }, { label: '[backspace]', width: 1 }],
      ['0', { latex: '{,}', label: ',' }, ...lettere(attesa)],
      ...(attesa.modo === 'disequazione' ? [['<', '>', '\\le', '\\ge', { latex: '\\lor', label: 'o' }]] : []),
    ],
  };
}

function lettere(attesa: RispostaAttesa) {
  if (attesa.modo === 'coppia') return attesa.incognite;
  const nomi = new Set<string>();
  if ('incognita' in attesa && attesa.incognita) nomi.add(attesa.incognita);
  if ('valore' in attesa) for (const nome of incognite(leggi(attesa.valore))) nomi.add(nome);
  return [...nomi].sort().map((nome) => (nome === PI_GRECO ? { latex: '\\pi', label: nome } : nome));
}

type Props = {
  attesa: RispostaAttesa;
  onCambia: (latex: string) => void;
  /** Riceve il contenuto attuale: onCambia arriva un attimo dopo il tasto e potrebbe essere ancora indietro. */
  onInvio: (latex: string) => void;
};

/** Campo per scrivere formule. MathLive è un componente web, non React: si collega con un ref. */
export function CampoRisposta({ attesa, onCambia, onInvio }: Props) {
  const campo = useRef<MathfieldElement>(null);

  // useEffect esegue il codice dopo che il componente è comparso nella pagina.
  useEffect(() => {
    const elemento = campo.current;
    if (!elemento) return;
    const pannello = window.mathVirtualKeyboard;
    // Quando la tastiera si apre, il campo resta visibile sopra di essa.
    const mostraCampo = () => {
      if (pannello.visible) elemento.scrollIntoView({ block: 'center' });
    };
    // Di solito dopo una cifra il cursore esce dall'esponente: comodo per x²+3, ma impedirebbe di scrivere 2¹².
    elemento.smartSuperscript = !chiedeEsponente(attesa);
    pannello.layouts = [tastiera(attesa)];
    pannello.addEventListener('geometrychange', mostraCampo);
    elemento.focus();
    return () => {
      pannello.removeEventListener('geometrychange', mostraCampo);
      pannello.hide();
    };
  }, [attesa]);

  return (
    <math-field
      ref={campo}
      aria-label={t('risposta.etichetta')}
      className="campo-risposta"
      onInput={(evento) => onCambia(evento.currentTarget.value)}
      onKeyDown={(evento) => {
        if (evento.key !== 'Enter') return;
        evento.preventDefault();
        onInvio(evento.currentTarget.value);
      }}
    />
  );
}
