import testi from './it.json';

/** Le chiavi vengono dal file JSON: una chiave scritta male è un errore di compilazione. */
export type ChiaveTesto = keyof typeof testi;

/** Restituisce un testo dell'interfaccia, sostituendo i segnaposto {{nome}} con i valori passati. */
export function t(chiave: ChiaveTesto, valori: Record<string, string | number> = {}): string {
  return sostituisci(testi[chiave], valori);
}

export function sostituisci(testo: string, valori: Record<string, string | number>): string {
  return testo.replace(/\{\{(\w+)\}\}/g, (segnaposto, nome: string) => String(valori[nome] ?? segnaposto));
}
