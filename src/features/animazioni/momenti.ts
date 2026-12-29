/** Momenti chiave dell'animazione di promozione, in secondi. Li usano sia le immagini sia i suoni. */
export const MOMENTI = {
  carica: 1,
  silenzio: 2.3,
  esplosione: 2.48,
  ricomposizione: 2.95,
  impatto: 3.55,
  ali: 4.25,
  riflesso: 4.35,
  fine: 5.4,
} as const;

/** Le 5 crepe, una per ogni domanda della serie. */
export const CREPE = [1.2, 1.55, 1.85, 2.05, 2.2] as const;

/** Con gli effetti ridotti c'è solo una dissolvenza tra i due stemmi. */
export const MOMENTI_RIDOTTI = { dissolvenza: 0.6, nome: 1, fine: 1.6 } as const;
