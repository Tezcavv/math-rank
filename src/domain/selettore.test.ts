import { expect, test } from 'vitest';
import { casualeDaSeme } from './casuale';
import { scegliPerLivello, selettorePredefinito, type Candidato } from './selettore';

const candidati: Candidato[] = ['A', 'B', 'C', 'D', 'E'].flatMap((argomento) =>
  [1000, 1100, 1200, 1300, 1400].map((elo) => ({ generatore: `${argomento}-${elo}`, argomento, elo })),
);

function simula(eloGiocatore: number, domande: number, disponibili = candidati): Candidato[] {
  const casuale = casualeDaSeme(7);
  const scelte: Candidato[] = [];
  for (let i = 0; i < domande; i++) {
    const argomentiPassati = scelte.map((scelta) => scelta.argomento);
    scelte.push(selettorePredefinito({ eloGiocatore, candidati: disponibili, argomentiPassati, casuale }));
  }
  return scelte;
}

test('mai due volte di seguito e al massimo 3 su 10 per argomento', () => {
  const argomenti = simula(1250, 500).map((scelta) => scelta.argomento);
  argomenti.forEach((argomento, i) => {
    if (i > 0) expect(argomento).not.toBe(argomenti[i - 1]);
    const finestra = argomenti.slice(i, i + 10);
    expect(finestra.filter((altro) => altro === argomento).length).toBeLessThanOrEqual(3);
  });
});

test('in prevalenza domande sotto il livello del giocatore', () => {
  const scelte = simula(1250, 1000);
  const sotto = scelte.filter((scelta) => scelta.elo < 1200).length;
  expect(sotto).toBeGreaterThan(500);
  expect(scelte.some((scelta) => scelta.elo > 1250)).toBe(true);
});

test('circa una domanda su 10 è un esercizio base già visto', () => {
  // A 1650 il livello più basso cercato è circa 1500: le domande da 1000 possono venire solo dal ripasso.
  const scelte = simula(1650, 2000);
  const base = scelte.filter((scelta) => scelta.elo === 1000).length;
  expect(base).toBeGreaterThan(140);
  expect(base).toBeLessThan(260);
  expect(scelte[0]!.elo).toBeGreaterThan(1000);
});

test('sotto i contenuti disponibili propone le domande più facili', () => {
  expect(simula(300, 50).every((scelta) => scelta.elo === 1000)).toBe(true);
});

test('con un solo argomento lo ripete invece di fermarsi', () => {
  const soloA = candidati.filter((candidato) => candidato.argomento === 'A');
  expect(simula(1250, 20, soloA)).toHaveLength(20);
});

test('priorità agli argomenti meno coperti', () => {
  const scelta = scegliPerLivello(1200, candidati, ['A', 'B', 'C', 'E', 'A'], casualeDaSeme(1));
  expect(scelta.argomento).toBe('D');
});

test('il limite di ripetizioni cede se le alternative sono troppo lontane', () => {
  const pochi: Candidato[] = [
    { generatore: 'a', argomento: 'A', elo: 1900 },
    { generatore: 'b', argomento: 'B', elo: 1000 },
    { generatore: 'c', argomento: 'C', elo: 1000 },
  ];
  expect(scegliPerLivello(1900, pochi, ['A', 'B', 'A', 'B', 'A', 'C'], casualeDaSeme(1)).generatore).toBe('a');
});

test('senza esercizi segnala l’errore', () => {
  expect(() => simula(1000, 1, [])).toThrow('Nessun esercizio disponibile');
});
