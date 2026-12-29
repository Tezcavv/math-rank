/** Tutte le costanti di gioco. Cambiare soglie o divisioni richiede una migrazione dei dati salvati. */
export const GIOCO = {
  puntiPerDivisione: 100,
  divisioniPerRank: 5,
  margineRetrocessione: 50,

  k: 32,
  kIniziale: 64,
  problemiConKIniziale: 20,
  scalaElo: 400,
  quotaPerditaNonLoSo: 0.5,

  serie: {
    domande: 5,
    correttePerPassare: 4,
    /** Punti sopra l'inizio della divisione I che si lascia; l'indice è il numero di risposte corrette. */
    puntiPerCorrette: [0, 20, 50, 85, 115, 145],
    /** Le domande sono centrate 150 punti sotto la soglia, con scarto massimo di 50. */
    distanzaDallaSoglia: 150,
    scartoLivello: 50,
  },

  test: {
    eloIniziale: 1200,
    eloMassimo: 1900,
    passi: [250, 200, 160, 130, 100, 80, 60, 50, 40],
    domandeMinime: 10,
    domandeMassime: 15,
    /** Dopo le domande minime ci si ferma se fra le ultime N ci sono sia esiti giusti sia sbagliati. */
    finestraStabilita: 4,
  },

  selettore: {
    /** Distanza dal livello del giocatore e frequenza. -147 equivale al 70% di probabilità di successo. */
    livelli: [
      { distanza: -147, peso: 60 },
      { distanza: 0, peso: 25 },
      { distanza: 120, peso: 15 },
    ],
    /** Esercizi entro questa distanza dal livello cercato sono considerati ugualmente adatti. */
    tolleranzaElo: 75,
    /** Oltre questa distanza il livello conta più del limite di ripetizioni per argomento. */
    distanzaMassimaPerVariare: 250,
    finestraArgomenti: 10,
    massimoPerArgomento: 3,
  },

  /** Quota del percorso che manca (se corretta) o già fatto (se errata) guadagnata o persa a ogni risposta. */
  padronanza: { quotaCorretta: 0.15, quotaErrata: 0.1 },

  /** Ultima divisione con contenuti: Gold I. Per ora la serie verso Platinum non si può giocare. */
  ultimaDivisioneConContenuti: 19,
} as const;
