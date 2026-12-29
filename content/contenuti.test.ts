import { readdirSync, readFileSync } from 'node:fs';
import katex from 'katex';
import { describe, expect, test } from 'vitest';
import testi from '../src/i18n/it.json';
import { assegnazioni, controllaUguaglianze, formule } from '../src/exercises/controllo';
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
    return readdirSync(cartella).filter((nome) => nome.endsWith('.mdx')).map((nome) => ({ nome, testo: readFileSync(new URL(nome, cartella), 'utf8') }));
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

  // Ogni uguaglianza deve essere vera. Quelle con le lettere devono esserlo sempre, oppure per i valori indicati nella
  // sezione: con un commento {/* verifica: 4 */} (più valori separati da ;) o con una formula come $x = 4$.
  test('le uguaglianze sono corrette', () => {
    let verificate = 0;
    const [corpo] = testo.split('## Errori tipici') as [string];
    for (const sezione of corpo.split(/^##+ .+$/m)) {
      const dichiarati = /\{\/\* verifica: (.+?) \*\/\}/.exec(sezione)?.[1]?.split(';') ?? [];
      const valori = dichiarati.flatMap((valore) => assegnazioni(`$x = ${valore}$`));
      expect(valori).toHaveLength(dichiarati.length);
      const controllo = controllaUguaglianze(sezione, valori);
      expect(controllo.false).toEqual(/\{\/\* da non verificare: (.+?) \*\/\}/.exec(sezione)?.[1]?.split(' | ') ?? []);
      verificate += controllo.verificate;
    }
    expect(verificate).toBeGreaterThanOrEqual(5);
  });

  test('le formule si possono disegnare', () => {
    for (const formula of formule(testo)) katex.renderToString(formula, { throwOnError: true, strict: 'error' });
  });
});
