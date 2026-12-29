import { expect, test } from 'vitest';
import { formule, leggiFormula } from '../controllo';
import { provaArgomento } from '../controlloGeneratori';
import { creaEsercizio } from '../index';
import { valuta } from '../verifica/valuta';

for (const id of ['N13', 'N14', 'N15', 'N16', 'N17']) provaArgomento(id);

test('N13: l’insieme indicato è il più piccolo che contiene il numero', () => {
  const conteggi = [0, 0, 0, 0];
  for (let seme = 0; seme < 400; seme++) {
    const { testo, risposta } = creaEsercizio('N13-insiemi', seme);
    const valore = valuta(leggiFormula(formule(testo)[0]!)!)!;
    const attesa = !('esatto' in valore) ? 3 : valore.esatto.d !== 1n ? 2 : valore.esatto.n < 0n ? 1 : 0;
    expect([testo, risposta.modo === 'scelta' && risposta.corretta]).toEqual([testo, attesa]);
    conteggi[attesa]!++;
  }
  expect(Math.min(...conteggi)).toBeGreaterThan(50);
});

test.each(['N04-confronta', 'N14-maggiore'])('%s: la risposta è davvero il numero più grande', (generatore) => {
  const numero = (latex: string) => {
    const valore = valuta(leggiFormula(latex)!)!;
    return 'esatto' in valore ? Number(valore.esatto.n) / Number(valore.esatto.d) : valore.reale;
  };
  for (let seme = 0; seme < 300; seme++) {
    const { testo, risposta } = creaEsercizio(generatore, seme);
    const valori = formule(testo).map(numero).sort((a, b) => b - a);
    expect(valori).toHaveLength(3);
    expect(valori[0]! - valori[1]!).toBeGreaterThan(1e-6);
    expect(risposta.modo === 'equivalente' && numero(risposta.valore)).toBeCloseTo(valori[0]!, 9);
  }
});
