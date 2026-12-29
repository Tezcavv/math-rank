import { describe, expect, test } from 'vitest';
import { attesa, variazioneElo } from './elo';
import {
  applicaRisposta,
  GRANDMASTER,
  lpMostrati,
  numeroDivisione,
  rankDi,
  rankGenerico,
  type StatoMateria,
} from './rank';

const stato = (elo: number, divisione = Math.floor(elo / 100), altro: Partial<StatoMateria> = {}) => ({
  elo,
  divisione,
  piccoDivisione: divisione,
  problemiGiocati: 100,
  serie: null,
  ...altro,
});
const etichetta = (s: StatoMateria) =>
  [rankDi(s.divisione), numeroDivisione(s.divisione), lpMostrati(s)].join(' ');

describe('variazione di Elo', () => {
  test.each([
    [0, 16, -16, -8],
    [-200, 8, -24, -12],
    [200, 24, -8, -4],
  ])('problema a %i punti dal giocatore', (distanza, corretta, errata, nonLoSo) => {
    expect(variazioneElo(1200, 1200 + distanza, 'corretta', 20)).toBe(corretta);
    expect(variazioneElo(1200, 1200 + distanza, 'errata', 20)).toBe(errata);
    expect(variazioneElo(1200, 1200 + distanza, 'non-lo-so', 20)).toBe(nonLoSo);
  });

  test('K è doppio nei primi 20 problemi', () => {
    expect(variazioneElo(1200, 1200, 'corretta', 19)).toBe(32);
    expect(variazioneElo(1200, 1200, 'corretta', 20)).toBe(16);
  });

  test('la variazione è almeno di 1 punto', () => {
    expect(variazioneElo(3000, 1000, 'corretta', 20)).toBe(1);
    expect(variazioneElo(1000, 3000, 'errata', 20)).toBe(-1);
    expect(variazioneElo(1000, 3000, 'non-lo-so', 20)).toBe(-1);
  });
});

describe('divisioni', () => {
  test('gli indici estremi corrispondono ai rank previsti', () => {
    expect([rankDi(0), numeroDivisione(0)]).toEqual(['iron', 'V']);
    expect([rankDi(34), numeroDivisione(34)]).toEqual(['master', 'I']);
    expect([rankDi(GRANDMASTER), numeroDivisione(GRANDMASTER)]).toEqual(['grandmaster', null]);
    expect(etichetta(stato(1342))).toBe('silver II 42');
  });

  test('Silver II a 90 LP, +24: Silver I a 14 LP', () => {
    expect(etichetta(applicaRisposta(stato(1390), 1590, 'corretta'))).toBe('silver I 14');
  });

  test('Silver I a 90 LP, +24: Elo fermo a 1500 e serie aperta', () => {
    const dopo = applicaRisposta(stato(1490), 1690, 'corretta');
    expect(dopo).toMatchObject({ elo: 1500, divisione: 14, serie: { domande: [], esiti: [] } });
    expect(etichetta(dopo)).toBe('silver I 100');
  });

  test('con la serie aperta le domande classificate sono sospese', () => {
    const conSerie = stato(1500, 14, { serie: { domande: [], esiti: [] } });
    expect(() => applicaRisposta(conSerie, 1500, 'corretta')).toThrow();
  });

  test('a 50 punti sotto si resta in divisione, oltre si scende', () => {
    // Problema alla pari ed errore: -16 punti.
    expect(etichetta(applicaRisposta(stato(1466, 15), 1466, 'errata'))).toBe('gold V 0');
    expect(etichetta(applicaRisposta(stato(1465, 15), 1465, 'errata'))).toBe('silver I 49');
  });

  test('retrocedendo il picco resta invariato', () => {
    expect(applicaRisposta(stato(1465, 15), 1465, 'errata').piccoDivisione).toBe(15);
  });

  test('Iron V non scende sotto 0', () => {
    expect(applicaRisposta(stato(5), 5, 'errata')).toMatchObject({ elo: 0, divisione: 0 });
  });

  test('Grandmaster non ha un massimo di LP e può retrocedere', () => {
    expect(lpMostrati(applicaRisposta(stato(3990, GRANDMASTER), 3990, 'corretta'))).toBe(506);
    expect(applicaRisposta(stato(3460, GRANDMASTER), 3460, 'errata').divisione).toBe(34);
  });
});

test('il rank generico è la media delle sole materie iniziate', () => {
  expect(rankGenerico([null, null])).toBeNull();
  expect(rankGenerico([stato(1200), null, stato(1701)])).toEqual({ elo: 1451, divisione: 14 });
  expect(rankGenerico([stato(1500, 14, { serie: { domande: [], esiti: [] } })])?.elo).toBe(1500);
});

test('la probabilità di superare la serie Silver-Gold resta quella voluta', () => {
  const probabilita = [1300, 1400, 1500, 1600, 1700].map((livello) => {
    const p = attesa(livello, 1350);
    return Math.round(100 * (5 * p ** 4 * (1 - p) + p ** 5));
  });
  expect(probabilita).toEqual([11, 29, 54, 75, 89]);
});
