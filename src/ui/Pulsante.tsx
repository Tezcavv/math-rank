import type { ButtonHTMLAttributes, AnchorHTMLAttributes } from 'react';

type Aspetto = 'principale' | 'secondario';

const COMUNE =
  'inline-flex min-h-12 items-center justify-center rounded-riquadro border px-5 text-center font-bold no-underline ' +
  'cursor-pointer hover:brightness-110 disabled:cursor-default disabled:opacity-50';
const ASPETTI: Record<Aspetto, string> = {
  principale: 'border-transparent bg-accento text-su-accento',
  secondario: 'border-bordo bg-superficie text-testo',
};

export function Pulsante({
  aspetto = 'principale',
  className = '',
  ...altro
}: ButtonHTMLAttributes<HTMLButtonElement> & { aspetto?: Aspetto }) {
  return <button type="button" className={`${COMUNE} ${ASPETTI[aspetto]} ${className}`} {...altro} />;
}

/** Stesso aspetto del pulsante, ma porta a un'altra pagina. */
export function PulsanteLink({
  aspetto = 'principale',
  className = '',
  children,
  ...altro
}: AnchorHTMLAttributes<HTMLAnchorElement> & { aspetto?: Aspetto }) {
  return (
    <a className={`${COMUNE} ${ASPETTI[aspetto]} ${className}`} {...altro}>
      {children}
    </a>
  );
}
