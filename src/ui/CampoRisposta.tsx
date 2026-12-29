import { MathfieldElement, type VirtualKeyboardLayout } from 'mathlive';
import 'mathlive/fonts.css';
import { useEffect, useRef } from 'react';
import { t } from '../i18n';

// Font e suoni non si cercano in rete: i font arrivano dal CSS importato qui sopra.
MathfieldElement.fontsDirectory = null;
MathfieldElement.soundsDirectory = null;
MathfieldElement.locale = 'it';
MathfieldElement.decimalSeparator = ',';

const TASTIERA: VirtualKeyboardLayout = {
  label: '123',
  tooltip: t('tastiera.titolo'),
  rows: [
    ['7', '8', '9', { latex: '\\frac{#@}{#0}', class: 'small' }, '[left]', '[right]'],
    ['4', '5', '6', 'x', '=', { label: '[backspace]', width: 1 }],
    ['1', '2', '3', '-', '+', { latex: '\\sqrt{#0}', class: 'small' }],
    ['0', { latex: '{,}', label: ',' }, ';', '(', ')', { latex: '#@^{#0}', class: 'small' }],
  ],
};

type Props = {
  onCambia: (latex: string) => void;
  onInvio: () => void;
};

/** Campo per scrivere formule. MathLive è un componente web, non React: si collega con un ref. */
export function CampoRisposta({ onCambia, onInvio }: Props) {
  const campo = useRef<MathfieldElement>(null);

  // useEffect esegue il codice dopo che il componente è comparso nella pagina.
  useEffect(() => {
    const elemento = campo.current;
    if (!elemento) return;
    const tastiera = window.mathVirtualKeyboard;
    // Quando la tastiera si apre, il campo resta visibile sopra di essa.
    const mostraCampo = () => {
      if (tastiera.visible) elemento.scrollIntoView({ block: 'center' });
    };
    tastiera.layouts = [TASTIERA];
    tastiera.addEventListener('geometrychange', mostraCampo);
    elemento.focus();
    return () => {
      tastiera.removeEventListener('geometrychange', mostraCampo);
      tastiera.hide();
    };
  }, []);

  return (
    <math-field
      ref={campo}
      aria-label={t('risposta.etichetta')}
      className="campo-risposta"
      onInput={(evento) => onCambia(evento.currentTarget.value)}
      onKeyDown={(evento) => {
        if (evento.key !== 'Enter') return;
        evento.preventDefault();
        onInvio();
      }}
    />
  );
}
