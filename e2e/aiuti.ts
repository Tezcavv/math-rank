import { expect, type Page } from '@playwright/test';
import { runnerImport } from 'vite';
import type { Esercizio } from '../src/exercises';
import type { Progressi } from '../src/domain/progressi';

/** Il codice degli esercizi importa file JSON e passa da Vite: qui lo si carica allo stesso modo. */
const esercizi = runnerImport<typeof import('../src/exercises')>('./src/exercises/index.ts');

/** Progressi salvati nel browser, letti direttamente dal database. */
export function leggiProgressi(page: Page): Promise<Progressi | null> {
  return page.evaluate(
    () =>
      new Promise((risolvi, rifiuta) => {
        const apertura = indexedDB.open('studio-matematica-progressi', 1);
        apertura.onerror = () => rifiuta(apertura.error);
        apertura.onsuccess = () => {
          const database = apertura.result;
          const lettura = database.transaction('progressi').objectStore('progressi').get('attuale');
          lettura.onsuccess = () => {
            database.close();
            risolvi(lettura.result?.dati ?? null);
          };
        };
      }),
  );
}

/** La domanda mostrata, già salvata e ricreata dal suo identificativo. */
export async function domandaAperta(page: Page, materia: 'numeri' | 'algebra'): Promise<Esercizio> {
  await page.getByRole('button', { name: 'Conferma' }).waitFor();
  const id = (await page.locator('[data-esercizio]').getAttribute('data-esercizio'))!;
  // Il salvataggio finisce un attimo dopo che la domanda è comparsa: qui si aspetta che sia concluso.
  await expect.poll(async () => (await leggiProgressi(page))?.materie[materia].domanda?.esercizio).toBe(id);
  const { module } = await esercizi;
  return module.esercizioDaId(id);
}

export async function scrivi(page: Page, tasti: string) {
  const campo = page.locator('math-field');
  await campo.click();
  await campo.press('ControlOrMeta+a');
  await campo.press('Backspace');
  await campo.pressSequentially(tasti);
}

function rispostaGiusta({ risposta }: Esercizio): string {
  if (risposta.modo === 'disequazione') return risposta.soluzione;
  return 'valori' in risposta ? risposta.valori.join(';') : 'valore' in risposta ? risposta.valore : '';
}

/** Risponde alla domanda aperta, in modo giusto o sbagliato, e conferma. */
export async function rispondi(page: Page, materia: 'numeri' | 'algebra', corretta: boolean) {
  const esercizio = await domandaAperta(page, materia);
  const { risposta } = esercizio;
  if (risposta.modo === 'scelta') {
    const indice = corretta ? risposta.corretta : (risposta.corretta + 1) % risposta.opzioni.length;
    await page.getByRole('radio').nth(indice).check();
  } else {
    const giusta = rispostaGiusta(esercizio);
    const sbagliata = { disequazione: 'x>12345', coppia: '12345;12345' }[risposta.modo as string] ?? '12345';
    // Inserire il LaTeX equivale a scriverlo; la digitazione vera è provata in digitazione.spec.ts.
    await page.locator('math-field').evaluate((campo, valore) => {
      (campo as HTMLElement & { value: string }).value = valore;
      campo.dispatchEvent(new Event('input', { bubbles: true }));
    }, corretta ? giusta : sbagliata);
  }
  await page.getByRole('button', { name: 'Conferma' }).click();
}

/** Importa progressi dal profilo, passando dai pulsanti come farebbe un utente. */
export async function importa(page: Page, progressi: unknown) {
  await page.goto('./#/profilo');
  await page.locator('input[type=file]').setInputFiles({
    name: 'progressi.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify({ tipo: 'studio-matematica-progressi', progressi })),
  });
  await page.getByRole('button', { name: 'Sostituisci i progressi' }).click();
  await page.getByText('Progressi importati.').waitFor();
}

export function progressiCon(elo: number, divisione: number, effetti = 'completi') {
  const vuota = { stato: null, test: null, domanda: null, registro: [] };
  const stato = { elo, divisione, piccoDivisione: divisione, problemiGiocati: 30, serie: null };
  return {
    versione: 1,
    materie: { numeri: { ...vuota, stato }, algebra: vuota },
    padronanza: {},
    preferenze: { audio: false, effetti },
  };
}
