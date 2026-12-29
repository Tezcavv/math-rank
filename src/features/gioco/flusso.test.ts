import { describe, expect, test } from 'vitest';
import { casualeDaSeme } from '../../domain/casuale';
import type { ProgressiMateria } from '../../domain/progressi';
import type { StatoMateria } from '../../domain/rank';
import { esercizioDaId, GENERATORI } from '../../exercises';
import { apriDomanda, modoAttuale, rispondi, type Catalogo } from './flusso';

// Gli stessi generatori attribuiti ad argomenti diversi: qui conta il flusso, non il contenuto.
const base = GENERATORI.filter((generatore) => generatore.argomento === 'A05' && generatore.adattoAllaSerie);
const argomenti = ['P1', 'P2', 'P3', 'P4', 'P5', 'P6'];
const candidati = argomenti.flatMap((argomento) =>
  base.map(({ id, elo }) => ({ generatore: id, argomento, elo })),
);
const catalogo: Catalogo = {
  candidati,
  candidatiSerie: candidati,
  argomenti: argomenti.map((id, i) => ({ id, ingresso: 10 + (i % 2), finale: i === 5 })),
};
const contesto = (seme = 1, adesso = 0) => ({ catalogo, casuale: casualeDaSeme(seme), adesso });

const nuova: ProgressiMateria = { stato: null, test: null, domanda: null, registro: [] };
const silverI: StatoMateria = {
  elo: 1500,
  divisione: 14,
  piccoDivisione: 14,
  problemiGiocati: 40,
  serie: { domande: [], esiti: [] },
};

test('la domanda aperta non cambia finché non si risponde', () => {
  const aperta = apriDomanda(nuova, contesto(1));
  expect(apriDomanda(aperta, contesto(2))).toBe(aperta);
});

test('una domanda di un generatore eliminato viene sostituita', () => {
  const vecchia = { ...nuova, domanda: { esercizio: 'eliminato:1', inizio: 0 } };
  expect(apriDomanda(vecchia, contesto()).domanda!.esercizio).toMatch(/^A05-/);
});

test('il test iniziale assegna il rank e registra ogni risposta', () => {
  const casuale = casualeDaSeme(5);
  let progressi = nuova;
  let domande = 0;
  while (!progressi.stato) {
    expect(modoAttuale(progressi)).toBe('test');
    progressi = apriDomanda(progressi, { catalogo, casuale, adesso: domande * 1000 });
    progressi = rispondi(progressi, domande % 2 ? 'non-lo-so' : 'corretta', domande * 1000 + 300);
    domande++;
  }
  expect(domande).toBe(10);
  expect(progressi.test).toBeNull();
  expect(progressi.registro).toHaveLength(10);
  expect(progressi.registro[3]).toMatchObject({ modo: 'test', esito: 'non-lo-so', tempoMs: 300 });
  expect(progressi.stato.problemiGiocati).toBe(0);
});

test('la classificata aggiorna l’Elo', () => {
  const stato = { ...silverI, elo: 1250, divisione: 12, serie: null };
  const dopo = rispondi(apriDomanda({ ...nuova, stato }, contesto()), 'corretta', 0);
  expect(dopo.stato!.elo).toBeGreaterThan(1250);
  expect(dopo.registro[0]!.modo).toBe('classificata');
});

describe('serie di promozione', () => {
  const gioca = (esiti: boolean[]) => {
    let progressi: ProgressiMateria = { ...nuova, stato: silverI };
    const ids: string[] = [];
    for (const esito of esiti) {
      progressi = apriDomanda(progressi, contesto(3));
      ids.push(progressi.domanda!.esercizio);
      progressi = rispondi(progressi, esito ? 'corretta' : 'errata', 0);
    }
    return { progressi, ids };
  };

  test('5 domande diverse, vicine a 1350, che non cambiano strada facendo', () => {
    const { ids } = gioca([true, false, true, true, true]);
    expect(new Set(ids).size).toBe(5);
    for (const id of ids) expect(Math.abs(esercizioDaId(id).elo - 1350)).toBeLessThanOrEqual(100);
  });

  test('riprende dalla domanda interrotta', () => {
    const { progressi } = gioca([true, false]);
    const serie = progressi.stato!.serie!;
    expect(serie.esiti).toEqual([true, false]);
    expect(apriDomanda(progressi, contesto(99)).domanda!.esercizio).toBe(serie.domande[2]);
  });

  test('usa solo argomenti del rank che si lascia, se bastano', () => {
    const conGold = { ...catalogo, argomenti: catalogo.argomenti.map((a, i) => (i === 0 ? { ...a, ingresso: 15 } : a)) };
    const aperta = apriDomanda({ ...nuova, stato: silverI }, { catalogo: conGold, casuale: casualeDaSeme(1), adesso: 0 });
    expect(aperta.stato!.serie!.domande).toHaveLength(5);
  });

  test('4 corrette promuovono, 3 no', () => {
    expect(gioca([true, true, true, true, false]).progressi.stato).toMatchObject({ elo: 1515, divisione: 15 });
    expect(gioca([true, true, true, false, false]).progressi.stato).toMatchObject({ elo: 1485, divisione: 14 });
  });

  test('funziona anche nei rank senza contenuti propri', () => {
    const stato = { ...silverI, elo: 1000, divisione: 9 };
    expect(apriDomanda({ ...nuova, stato }, contesto()).stato!.serie!.domande).toHaveLength(5);
  });
});
