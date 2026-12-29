import { describe, expect, test } from 'vitest';
import { casualeDaSeme } from './casuale';
import { lpMostrati, type StatoMateria } from './rank';
import { componiSerie, concludiSerie, registraEsitoSerie, serieGiocabile } from './serie';

const silverI = (corrette: number): StatoMateria => ({
  elo: 1500,
  divisione: 14,
  piccoDivisione: 14,
  problemiGiocati: 50,
  serie: { domande: [], esiti: Array.from({ length: 5 }, (_, i) => i < corrette) },
});

describe('esito della serie', () => {
  test.each([
    [5, 15, 45],
    [4, 15, 15],
    [3, 14, 85],
    [2, 14, 50],
    [1, 14, 20],
    [0, 14, 0],
  ])('%i corrette: divisione %i, %i LP', (corrette, divisione, lp) => {
    const dopo = concludiSerie(silverI(corrette));
    expect([dopo.divisione, lpMostrati(dopo), dopo.serie]).toEqual([divisione, lp, null]);
    expect(dopo.piccoDivisione).toBe(divisione);
  });

  test('da Master I si arriva a Grandmaster', () => {
    const dopo = concludiSerie({ ...silverI(4), elo: 3500, divisione: 34 });
    expect(dopo).toMatchObject({ elo: 3515, divisione: 35 });
  });

  test('le singole domande non cambiano l’Elo e se ne giocano sempre 5', () => {
    let stato: StatoMateria = { ...silverI(0), serie: { domande: [], esiti: [] } };
    for (const corretta of [false, false, true, true]) {
      stato = registraEsitoSerie(stato, corretta);
      expect(stato.elo).toBe(1500);
      expect(() => concludiSerie(stato)).toThrow();
    }
    stato = registraEsitoSerie(stato, true);
    expect(() => registraEsitoSerie(stato, true)).toThrow();
    expect(concludiSerie(stato).elo).toBe(1485);
  });
});

test('la serie verso Platinum non è ancora giocabile', () => {
  expect(serieGiocabile(14)).toBe(true);
  expect(serieGiocabile(19)).toBe(false);
});

test('composizione: 5 argomenti diversi, il debole quarto, il misto ultimo, livello corretto', () => {
  const argomenti = ['A01', 'A02', 'A03', 'A04', 'A05', 'A06'].map((id, i) => ({
    id,
    finale: i === 5,
    quotaCorrette: id === 'A03' ? 0.2 : 0.8,
  }));
  for (let seme = 0; seme < 200; seme++) {
    const domande = componiSerie(14, argomenti, casualeDaSeme(seme));
    expect(new Set(domande.map((d) => d.argomento)).size).toBe(5);
    expect(domande[3]).toMatchObject({ argomento: 'A03', ruolo: 'debole' });
    expect(domande[4]).toMatchObject({ argomento: 'A06', ruolo: 'finale' });
    expect(domande.slice(0, 4).every((d) => d.elo >= 1300 && d.elo <= 1400)).toBe(true);
    expect(domande[4]!.elo).toBeGreaterThanOrEqual(1400);
    expect(domande[4]!.elo).toBeLessThanOrEqual(1500);
  }
  expect(() => componiSerie(14, argomenti.slice(0, 4), casualeDaSeme(1))).toThrow();
});
