import { intero, scegli, type Casuale } from '../domain/casuale';
import { sostituisci } from '../i18n';
import { frazioneLatex } from './latex';
import type { Generatore } from './tipi';
import type { Forma, RispostaAttesa } from './verifica';
import type { Razionale } from './verifica/razionale';

/* Funzioni usate da molti generatori, per non ripetere sempre le stesse righe. */

/** I testi di un argomento stanno in content/it/<materia>/<id>.json: una chiave sbagliata non compila. */
export function testiEsercizi<T extends Record<string, string>>(testi: T) {
  return (chiave: keyof T & string, valori: Record<string, string | number> = {}): string =>
    sostituisci(testi[chiave]!, valori);
}

/** L'argomento sono i primi 3 caratteri dell'id: "N01-precedenze" è dell'argomento N01. */
export function generatore(id: string, elo: number, crea: Generatore['crea'], adattoAllaSerie = true): Generatore {
  return { id, argomento: id.slice(0, 3), elo, adattoAllaSerie, crea };
}

/** Intero con segno casuale e valore assoluto tra minimo e massimo. */
export const conSegno = (casuale: Casuale, minimo: number, massimo: number) =>
  intero(casuale, minimo, massimo) * scegli(casuale, [1, -1]);

export const mcdInteri = (a: number, b: number): number => (b === 0 ? Math.abs(a) : mcdInteri(b, a % b));
export const mcmInteri = (a: number, b: number) => (a * b) / mcdInteri(a, b);

/** Interi da min a max, estremi compresi. */
export const daA = (min: number, max: number) => Array.from({ length: max - min + 1 }, (_, i) => min + i);

/** Toglie l'errore dei calcoli in virgola mobile: 0.1 * 3 diventa 0.3. */
export const pulito = (valore: number) => Number(valore.toFixed(8));

/** Numero in LaTeX con la virgola decimale e, da 10 000 in su, uno spazio ogni tre cifre. */
export function num(valore: number): string {
  const [intera = '', decimali] = String(pulito(valore)).split('.');
  const conSpazi = Math.abs(valore) >= 10000 ? intera.replace(/\B(?=(\d{3})+$)/g, '\\,') : intera;
  return decimali ? `${conSpazi}{,}${decimali}` : conSpazi;
}

/** Prezzo: 3 oppure 3,50. */
export const euro = (valore: number) =>
  Number.isInteger(pulito(valore)) ? num(valore) : pulito(valore).toFixed(2).replace('.', '{,}');

/** Mette tra parentesi i numeri negativi, da usare dopo un'operazione. */
export const par = (valore: number) => (valore < 0 ? `(${num(valore)})` : num(valore));

/** Somma di termini con coefficienti: [[3, 'x^2'], [-1, 'x'], [5, '']] diventa 3x^2-x+5. */
export function poli(...termini: (readonly [coefficiente: number, lettere: string])[]): string {
  let testo = '';
  for (const [coefficiente, lettere] of termini) {
    if (coefficiente === 0) continue;
    const segno = coefficiente < 0 ? '-' : testo ? '+' : '';
    const assoluto = Math.abs(coefficiente);
    testo += segno + (assoluto === 1 && lettere ? '' : num(assoluto)) + lettere;
  }
  return testo || '0';
}

type Extra = { incognita?: string; percentuale?: true };

/** La risposta va calcolata e scritta nella forma indicata. */
export const inForma = (valore: string, forma: Forma, extra: Extra = {}): RispostaAttesa => ({
  modo: 'forma',
  valore,
  forma,
  ...extra,
});

/** Con {,} e non con il punto: 1.125 si potrebbe leggere come millecentoventicinque. */
export const senzaPunto = (valore: number) => String(pulito(valore)).replace('.', '{,}');

export const risultato = (valore: number, extra?: Extra) => inForma(senzaPunto(valore), { tipo: 'numero' }, extra);

/** k volte π, da lasciare scritto così. */
export const conPi = (k: number): RispostaAttesa => inForma(piGreco(k), { tipo: 'pi-greco' });
export const piGreco = (k: number) => (k === 1 ? '\\pi' : `${num(k)}\\pi`);

export const ridotta = (valore: Razionale, extra?: Extra) =>
  inForma(frazioneLatex(valore), { tipo: 'frazione-ridotta' }, extra);
