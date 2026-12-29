import type { Page } from '@playwright/test';
import { leggi } from '../src/exercises/verifica/espressione';
import { quoziente, opposto, razionale, somma, type Razionale } from '../src/exercises/verifica/razionale';
import { valuta } from '../src/exercises/verifica/valuta';

/** Risolve l'equazione di primo grado mostrata nella pagina, leggendola come farebbe un utente. */
export async function risolvi(page: Page): Promise<Razionale | 'nessuna' | 'infinite'> {
  // L'ultima formula in evidenza: nella lezione, prima della domanda ci sono quelle degli esempi.
  const latex = await page.locator('.katex-display annotation').last().textContent();
  const equazione = leggi(latex!);
  if (equazione.tipo !== 'uguale') throw new Error(`Non è un'equazione: ${latex}`);
  const differenza = (x: number): Razionale => {
    const [a, b] = equazione.argomenti.map((lato) => valuta(lato, new Map([['x', razionale(x)]])));
    if (!a || !b || !('esatto' in a) || !('esatto' in b)) throw new Error(`Non calcolabile: ${latex}`);
    return somma(a.esatto, opposto(b.esatto));
  };
  const inZero = differenza(0);
  const pendenza = somma(differenza(1), opposto(inZero));
  if (pendenza.n === 0n) return inZero.n === 0n ? 'infinite' : 'nessuna';
  return quoziente(opposto(inZero), pendenza);
}

export async function scrivi(page: Page, testo: string) {
  const campo = page.locator('math-field');
  await campo.click();
  await campo.press('ControlOrMeta+a');
  await campo.press('Backspace');
  await campo.pressSequentially(testo);
}

/** Risponde alla domanda aperta, in modo giusto o sbagliato, e conferma. */
export async function rispondi(page: Page, corretta: boolean) {
  await page.getByRole('button', { name: 'Conferma' }).waitFor();
  const soluzione = await risolvi(page);
  if (await page.getByRole('radio').count()) {
    const giusta = soluzione === 'nessuna' ? 'Nessuna' : soluzione === 'infinite' ? 'Infinite' : 'Una sola';
    const sbagliata = giusta === 'Nessuna' ? 'Infinite' : 'Nessuna';
    await page.getByRole('radio', { name: corretta ? giusta : sbagliata }).check();
  } else {
    if (typeof soluzione === 'string') throw new Error('Attesa una sola soluzione');
    const { n, d } = corretta ? soluzione : somma(soluzione, razionale(1));
    await scrivi(page, d === 1n ? String(n) : `${n}/${d}`);
  }
  await page.getByRole('button', { name: 'Conferma' }).click();
}
