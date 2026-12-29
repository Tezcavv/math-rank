import type { Razionale } from './verifica/razionale';

/** Somma di termini con i segni al posto giusto: ["3x", "-5"] diventa "3x-5". I termini vuoti si saltano. */
export function sommaLatex(...termini: string[]): string {
  const presenti = termini.filter((termine) => termine !== '');
  if (presenti.length === 0) return '0';
  return presenti.map((termine, i) => (i > 0 && !termine.startsWith('-') ? `+${termine}` : termine)).join('');
}

/** Termine con la lettera: 1 diventa "x", -1 "-x", 0 niente. */
export function termineX(coefficiente: number): string {
  if (coefficiente === 0) return '';
  if (Math.abs(coefficiente) === 1) return coefficiente > 0 ? 'x' : '-x';
  return `${coefficiente}x`;
}

/** Termine noto: 0 non si scrive. */
export const noto = (valore: number): string => (valore === 0 ? '' : String(valore));

/** ax + b */
export const lineare = (a: number, b: number): string => sommaLatex(termineX(a), noto(b));

export function frazioneLatex({ n, d }: Razionale): string {
  if (d === 1n) return String(n);
  return `${n < 0n ? '-' : ''}\\frac{${n < 0n ? -n : n}}{${d}}`;
}
