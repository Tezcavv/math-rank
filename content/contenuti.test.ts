import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import testi from '../src/i18n/it.json';
import { leggi } from '../src/exercises/verifica/espressione';
import { uguali } from '../src/exercises/verifica/razionale';
import { valuta } from '../src/exercises/verifica/valuta';
import argomenti from './topics.json';

describe('mappa degli argomenti', () => {
  const perId = new Map(argomenti.map((argomento) => [argomento.id, argomento]));

  test('identificativi unici e titoli presenti', () => {
    expect(perId.size).toBe(argomenti.length);
    for (const { id } of argomenti) expect(testi).toHaveProperty([`argomento.${id}`]);
  });

  test('i prerequisiti esistono e non sono più difficili dell’argomento', () => {
    for (const { id, elo, prerequisiti } of argomenti) {
      for (const prerequisito of prerequisiti) {
        expect([id, prerequisito, perId.has(prerequisito)]).toEqual([id, prerequisito, true]);
        expect(perId.get(prerequisito)!.elo).toBeLessThanOrEqual(elo);
      }
    }
  });

  test('non ci sono prerequisiti circolari', () => {
    const completati = new Set<string>();
    let rimasti = argomenti;
    while (rimasti.length > 0) {
      const pronti = rimasti.filter(({ prerequisiti }) => prerequisiti.every((id) => completati.has(id)));
      expect(pronti).not.toHaveLength(0);
      pronti.forEach(({ id }) => completati.add(id));
      rimasti = rimasti.filter(({ id }) => !completati.has(id));
    }
  });
});

const lezioni = ['algebra', 'numeri'].flatMap((materia) => {
  const cartella = new URL(`./it/${materia}/`, import.meta.url);
  try {
    return readdirSync(cartella).map((nome) => ({ nome, testo: readFileSync(new URL(nome, cartella), 'utf8') }));
  } catch {
    return [];
  }
});

describe.each(lezioni)('lezione $nome', ({ testo }) => {
  test('segue la struttura fissa e il tono richiesto', () => {
    const titoli = [...testo.matchAll(/^## (.+)$/gm)].map((trovato) => trovato[1]!.trim());
    expect(titoli).toEqual(['L’idea', 'Esempi svolti', 'Errori tipici']);
    expect(testo).not.toMatch(/ovviamente|banale|come tutti sanno/i);
  });

  // Ogni esempio dichiara la soluzione con {/* verifica: 4 */}: tutti i passaggi $$ devono essere veri per quella x.
  test('i passaggi degli esempi sono corretti', () => {
    const esempi = testo.split(/^##+ .+$/m).filter((sezione) => sezione.includes('$$'));
    expect(esempi.length).toBeGreaterThan(0);
    for (const esempio of esempi) {
      const soluzione = /\{\/\* verifica: (.+?) \*\/\}/.exec(esempio)?.[1];
      if (!soluzione) throw new Error(`Esempio senza soluzione da verificare: ${esempio.slice(0, 80)}`);
      const x = valuta(leggi(soluzione));
      if (!x || !('esatto' in x)) throw new Error('Soluzione non esatta');
      for (const [, formula] of esempio.matchAll(/\$\$([\s\S]+?)\$\$/g)) {
        const letta = leggi(formula!);
        if (letta.tipo !== 'uguale') continue;
        const [a, b] = letta.argomenti.map((membro) => valuta(membro, new Map([['x', x.esatto]])));
        const vera = a && b && 'esatto' in a && 'esatto' in b && uguali(a.esatto, b.esatto);
        expect([formula, vera]).toEqual([formula, true]);
      }
    }
  });
});
