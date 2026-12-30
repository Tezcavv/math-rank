import { expect, test, type Page } from '@playwright/test';
import { runnerImport } from 'vite';
import { domandaAperta, importa, leggiProgressi, progressiCon, rispondi, scrivi } from './aiuti';

test.beforeEach(({ page }) => {
  // Qualsiasi errore JavaScript fa fallire il test.
  page.on('pageerror', (errore) => {
    throw errore;
  });
});

const corretta = (page: Page) => page.getByRole('heading', { name: 'Corretta', exact: true });

test('dalla home alla mappa, alla lezione e alla mini-verifica', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('link', { name: 'Argomenti' }).first().click();
  await expect(page.getByRole('heading', { level: 3 })).toHaveCount(38);
  await page.getByRole('link', { name: 'Lezione: Percentuali' }).click();
  await expect(page.getByRole('heading', { name: 'Errori tipici' })).toBeVisible();
  await page.getByRole('button', { name: 'Mini-verifica' }).click();
  for (let i = 0; i < 3; i++) {
    await page.getByRole('button', { name: 'Non lo so' }).click();
    await expect(page.getByRole('heading', { name: 'Ecco come si fa' })).toBeFocused();
    await page.getByRole('button', { name: 'Avanti' }).click();
  }
  await expect(page.getByText('Risposte corrette: 0 su 3.')).toBeVisible();
});

test('allenamento: una risposta dubbia non è un errore', async ({ page }) => {
  await page.goto('./#/allenamento/N01');
  await page.getByRole('button', { name: 'Conferma' }).click();
  await expect(page.getByText('Scrivi una risposta prima di confermare.')).toBeVisible();
  await scrivi(page, '1.000');
  await page.getByRole('button', { name: 'Conferma' }).click();
  await expect(page.getByText('Il punto si può leggere in due modi')).toBeVisible();
  for (const difficolta of ['Media', 'Difficile']) {
    await page.getByRole('button', { name: difficolta }).click();
    await page.getByRole('button', { name: 'Non lo so' }).click();
    await expect(page.getByRole('heading', { name: 'Soluzione' })).toBeVisible();
  }
});

test('test iniziale: si interrompe, riprende e assegna il rank; poi la classificata', async ({ page }) => {
  test.setTimeout(60_000);
  await page.goto('./#/gioca/algebra');
  await page.getByRole('button', { name: 'Inizia il test' }).click();
  for (let i = 0; i < 10; i++) {
    await expect(page.getByText(`Domanda ${i + 1}, in totale`)).toBeVisible();
    // Dopo due domande si ricarica: il test riprende dalla stessa domanda.
    if (i === 2) {
      const { id } = await domandaAperta(page, 'algebra');
      await page.reload();
      await expect(page.getByText('Domanda 3, in totale')).toBeVisible();
      expect((await domandaAperta(page, 'algebra')).id).toBe(id);
    }
    await rispondi(page, 'algebra', i % 2 === 0);
  }
  await expect(page.getByRole('heading', { name: 'Il tuo rank di partenza' })).toBeVisible();
  await expect(page.getByRole('status')).toHaveText(/^(Bronze|Silver) /);

  await page.getByRole('button', { name: 'Gioca classificata' }).click();
  await rispondi(page, 'algebra', true);
  await expect(corretta(page)).toBeVisible();
  await expect(page.getByText(/^\+\d+ LP$/)).toBeVisible();
  await page.getByRole('button', { name: 'Prossima domanda' }).click();
  await rispondi(page, 'algebra', false);
  await expect(page.getByText(/^−\d+ LP$/)).toBeVisible();
  await expect(page.getByText('Da ripassare')).toBeVisible();
});

test('serie vinta: 5 crepe, animazione e nuovo rank', async ({ page }) => {
  await importa(page, progressiCon(1500, 14));
  await page.goto('./#/gioca/numeri');
  // Elo alla soglia ma serie non ancora aperta: basta una risposta giusta.
  await rispondi(page, 'numeri', true);
  await page.getByRole('button', { name: 'Prossima domanda' }).click();
  await page.getByRole('button', { name: 'Inizia la serie' }).click();
  for (let i = 1; i <= 5; i++) {
    await expect(page.getByText(`Domanda ${i} di 5`)).toBeVisible();
    await rispondi(page, 'numeri', true);
    await expect(corretta(page)).toBeVisible();
    await expect(page.locator('.crepa-aperta')).toHaveCount(i);
    await page.getByRole('button', { name: i < 5 ? 'Prossima domanda' : 'Vedi il risultato' }).click();
  }
  const animazione = page.getByRole('dialog', { name: 'Promozione!' });
  await expect(animazione.getByText('Silver I', { exact: true })).toBeVisible();
  // Senza saltarla dura circa 5 secondi.
  await expect(animazione.getByText('Gold V', { exact: true })).toBeVisible({ timeout: 10_000 });
  await animazione.getByRole('button', { name: 'Continua' }).click({ timeout: 10_000 });
  await expect(page.getByRole('heading', { name: 'Promozione: Gold V' })).toBeFocused();
  await expect(page.getByText('Risposte corrette: 5 su 5. Ora sei in Gold V, 45 LP.')).toBeVisible();
});

test('serie persa: niente animazione, soluzioni e argomenti da ripassare', async ({ page }) => {
  const progressi = progressiCon(1500, 14, 'ridotti');
  await importa(page, progressi);
  await page.goto('./#/gioca/numeri');
  await rispondi(page, 'numeri', true);
  await page.getByRole('button', { name: 'Prossima domanda' }).click();
  await page.getByRole('button', { name: 'Inizia la serie' }).click();
  for (let i = 1; i <= 5; i++) {
    await rispondi(page, 'numeri', i > 2);
    await page.getByRole('button', { name: i < 5 ? 'Prossima domanda' : 'Vedi il risultato' }).click();
  }
  await expect(page.getByRole('heading', { name: 'Serie non superata' })).toBeVisible();
  await expect(page.getByText('Risposte corrette: 3 su 5. Ora sei in Silver I, 85 LP.')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Da ripassare' })).toBeVisible();
  await expect(page.getByRole('dialog')).toHaveCount(0);
});

test('Gold I a 100 LP: contenuti in arrivo al posto della serie', async ({ page }) => {
  await importa(page, progressiCon(1995, 19));
  await page.goto('./#/gioca/numeri');
  await rispondi(page, 'numeri', true);
  await page.getByRole('button', { name: 'Prossima domanda' }).click();
  await expect(page.getByRole('heading', { name: 'Nuovi contenuti in arrivo' })).toBeVisible();
});

test('due schede: la seconda si ferma invece di sovrascrivere i progressi', async ({ page, context }) => {
  await importa(page, progressiCon(1300, 13));
  await page.goto('./#/gioca/numeri');
  await rispondi(page, 'numeri', true);
  await page.getByRole('button', { name: 'Prossima domanda' }).click();
  await page.getByRole('button', { name: 'Conferma' }).waitFor();

  const altra = await context.newPage();
  await altra.goto('./#/gioca/numeri');
  await rispondi(altra, 'numeri', true);
  await expect(corretta(altra)).toBeVisible();
  await expect.poll(async () => (await leggiProgressi(altra))!.materie.numeri.registro.length).toBe(2);

  await page.getByRole('button', { name: 'Non lo so' }).click();
  await expect(page.getByRole('button', { name: 'Ricarica' })).toBeVisible();
  expect((await leggiProgressi(page))!.materie.numeri.registro).toHaveLength(2);
});

test('esportazione: il file si può importare di nuovo; un file estraneo non cambia nulla', async ({ page }) => {
  await importa(page, progressiCon(1234, 12));
  const scaricato = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Esporta i progressi' }).click();
  const percorso = await (await scaricato).path();
  await importa(page, progressiCon(1700, 17));
  await expect(page.getByText('Gold III, 0 LP')).toBeVisible();
  await page.locator('input[type=file]').setInputFiles({ name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('{}') });
  await expect(page.getByText('Questo file non contiene progressi leggibili.')).toBeVisible();
  await page.locator('input[type=file]').setInputFiles(percorso);
  await page.getByRole('button', { name: 'Sostituisci i progressi' }).click();
  await expect(page.getByText('Silver III, 34 LP')).toBeVisible();
});

const lezioni = (lettera: string, quante: number) =>
  Array.from({ length: quante }, (_, i) => `#/lezione/${lettera}${String(i + 1).padStart(2, '0')}`);
const PAGINE = {
  'le schermate': ['', '#/profilo', '#/mappa/numeri', '#/mappa/algebra', '#/mappa/geometria', '#/mappa/dati', '#/mappa/funzioni', '#/gioca/numeri', '#/allenamento/A11'],
  'gli esercizi con un disegno': ['G02', 'G06', 'G11', 'G23', 'G25', 'G28', 'G30', 'G33'].map((id) => `#/allenamento/${id}`),
  'gli esercizi con un grafico': ['D02', 'D05', 'D07', 'D13', 'D17', 'D21', 'D24', 'D27', 'D30', 'F05', 'F11', 'F12', 'F15', 'F19'].map((id) => `#/allenamento/${id}`),
  'le lezioni di Numeri, Bronze': lezioni('B', 21),
  'le lezioni di Numeri': lezioni('N', 17),
  'le lezioni di Algebra, Bronze': lezioni('C', 12),
  'le lezioni di Algebra': lezioni('A', 14),
  'le lezioni di Geometria, prima parte': lezioni('G', 37).slice(0, 18),
  'le lezioni di Geometria, seconda parte': lezioni('G', 37).slice(18),
  'le lezioni di Dati, prima parte': lezioni('D', 33).slice(0, 17),
  'le lezioni di Dati, seconda parte': lezioni('D', 33).slice(17),
  'le lezioni di Funzioni': lezioni('F', 21),
};
for (const [nome, percorsi] of Object.entries(PAGINE)) {
  test(`non scorrono in orizzontale: ${nome}`, async ({ page }) => {
    const larghe: string[] = [];
    for (const percorso of percorsi) {
      await page.goto(`./${percorso}`);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      if (percorso.includes('lezione')) await expect(page.getByRole('heading', { name: 'Errori tipici' })).toBeVisible();
      if ((await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)) > 0) larghe.push(percorso);
    }
    expect(larghe).toEqual([]);
  });
}

test('geometria: il disegno ha una descrizione e π si scrive con il suo tasto', async ({ page }) => {
  await page.goto('./#/allenamento/G21');
  await expect(page.locator('math-field')).toBeVisible();
  const { module } = await runnerImport<typeof import('../src/exercises')>('./src/exercises/index.ts');
  const id = await page.locator('[data-esercizio]').getAttribute('data-esercizio');
  const { figura, risposta } = module.esercizioDaId(id!);
  if (figura) await expect(page.getByRole('img', { name: figura.descrizione })).toBeVisible();
  await scrivi(page, (risposta as { valore: string }).valore.replace('\\pi', ''));
  await page.locator('math-field').evaluate(() => window.mathVirtualKeyboard.show());
  await page.locator('.ML__keyboard').getByText('π', { exact: true }).click();
  await page.evaluate(() => window.mathVirtualKeyboard.hide());
  await page.getByRole('button', { name: 'Conferma' }).click();
  await expect(corretta(page)).toBeVisible();
});

test('un indirizzo sbagliato è gestito', async ({ page }) => {
  await page.goto('./#/lezione/Z99');
  await expect(page.getByText('Questa pagina non esiste.')).toBeVisible();
});

test('si può rispondere solo con la tastiera', async ({ page }) => {
  await page.goto('./#/allenamento/N01');
  await expect(page.locator('math-field')).toBeFocused();
  await page.keyboard.type('99999');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Non è corretta' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Un altro esercizio' })).toBeFocused();
});

test('Invio subito dopo l’ultima cifra valuta la risposta intera', async ({ page }) => {
  await page.goto('./#/allenamento/N01');
  const { module } = await runnerImport<typeof import('../src/exercises')>('./src/exercises/index.ts');
  const id = await page.locator('[data-esercizio]').getAttribute('data-esercizio');
  const { risposta } = module.esercizioDaId(id!);
  // Tutti i tasti nello stesso istante: MathLive segnala le modifiche solo dopo, quando Invio è già arrivato.
  await page.locator('math-field').evaluate((campo, cifre) => {
    const interno = campo.shadowRoot!.querySelector('[part=keyboard-sink]')!;
    for (const data of cifre) interno.dispatchEvent(new InputEvent('input', { data, inputType: 'insertText' }));
    interno.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', bubbles: true, composed: true }));
  }, (risposta as { valore: string }).valore);
  await expect(corretta(page)).toBeVisible();
});

test('dopo la prima visita funziona senza rete', async ({ page, context }) => {
  await page.goto('./');
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => undefined));
  await page.reload();
  await context.setOffline(true);
  await page.goto('./#/lezione/A12');
  const lezione = page.getByRole('heading', { name: 'Errori tipici' });
  // Prima di ricaricare si aspetta: un caricamento interrotto a metà darebbe un falso errore.
  await expect(lezione).toBeVisible();
  await page.reload();
  await expect(lezione).toBeVisible();
  await page.goto('./#/allenamento/N15');
  await expect(page.locator('math-field')).toBeVisible();
});

test.describe('senza service worker', () => {
  test.use({ serviceWorkers: 'block' });

  test('se una pagina non si scarica compare un avviso, non uno schermo vuoto', async ({ page }) => {
    await page.route('**/assets/PaginaLezione-*.js', (richiesta) => richiesta.abort());
    await page.goto('./#/lezione/N01');
    await expect(page.getByRole('heading', { name: 'Questa pagina non si è caricata' })).toBeVisible();
    await page.getByRole('link', { name: 'Home' }).click();
    await expect(page.getByRole('link', { name: 'Argomenti' }).first()).toBeVisible();
  });
});

test('un vecchio salvataggio con il rank Iron riparte da Bronze V', async ({ page }) => {
  await importa(page, progressiCon(320, 3));
  await page.goto('./#/gioca/numeri');
  await expect(page.getByText('Bronze V', { exact: true }).first()).toBeVisible();
  await rispondi(page, 'numeri', false);
  await expect(page.getByText(/LP$/).first()).toBeVisible();
  const progressi = await leggiProgressi(page);
  expect(progressi).toMatchObject({ versione: 5, materie: { numeri: { stato: { elo: 500, divisione: 5 } } } });
});
