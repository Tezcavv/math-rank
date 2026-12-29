import { expect, test } from '@playwright/test';
import { rispondi, scrivi } from './aiuti';

test.beforeEach(({ page }) => {
  // Qualsiasi errore JavaScript fa fallire il test.
  page.on('pageerror', (errore) => {
    throw errore;
  });
});

test('dalla home alla lezione, fino alla mini-verifica', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('link', { name: 'Lezione' }).click();
  await expect(page.getByRole('heading', { name: 'Errori tipici' })).toBeVisible();
  await page.getByRole('button', { name: 'Mini-verifica' }).click();
  for (const corretta of [true, true, false]) {
    await rispondi(page, corretta);
    await expect(page.getByRole('heading', { name: corretta ? 'Corretta' : 'Non è corretta', exact: true })).toBeFocused();
    await page.getByRole('button', { name: 'Avanti' }).click();
  }
  await expect(page.getByText('Risposte corrette: 2 su 3.')).toBeVisible();
});

test('allenamento: risposte dubbie senza errore, tutte le difficoltà', async ({ page }) => {
  await page.goto('./#/allenamento/A05');
  await page.getByRole('button', { name: 'Conferma' }).click();
  await expect(page.getByText('Scrivi una risposta prima di confermare.')).toBeVisible();
  await scrivi(page, '1.000');
  await page.getByRole('button', { name: 'Conferma' }).click();
  await expect(page.getByText('Il punto si può leggere in due modi')).toBeVisible();
  await rispondi(page, true);
  await expect(page.getByRole('heading', { name: 'Corretta', exact: true })).toBeVisible();
  for (const difficolta of ['Media', 'Difficile']) {
    await page.getByRole('button', { name: difficolta }).click();
    for (let i = 0; i < 2; i++) {
      await rispondi(page, true);
      await expect(page.getByRole('heading', { name: 'Corretta', exact: true })).toBeVisible();
      await page.getByRole('button', { name: 'Un altro esercizio' }).click();
    }
  }
});

test('classificata: la domanda resta aperta, l’errore toglie LP e porta alla lezione', async ({ page }) => {
  await page.goto('./#/classificata');
  const equazione = page.locator('.katex-display annotation');
  const testo = await equazione.textContent();
  await page.getByRole('link', { name: 'Tutti gli argomenti' }).click();
  await page.getByRole('link', { name: 'Gioca classificata' }).click();
  await expect(equazione).toHaveText(testo!);

  await rispondi(page, true);
  await expect(page.getByText(/^\+\d+ LP$/)).toBeVisible();
  await page.getByRole('button', { name: 'Prossima domanda' }).click();
  await rispondi(page, false);
  await expect(page.getByText(/^−\d+ LP$/)).toBeVisible();
  await page.getByRole('link', { name: 'Equazioni di primo grado' }).click();
  await expect(page.getByRole('heading', { name: 'L’idea' })).toBeVisible();
});

test('classificata: "Non lo so" e, a forza di vincere, la soglia della serie', async ({ page }) => {
  // Gioca una ventina di domande: serve più tempo dei 30 secondi predefiniti.
  test.setTimeout(90_000);
  await page.goto('./#/classificata');
  await page.getByRole('button', { name: 'Non lo so' }).click();
  await expect(page.getByRole('heading', { name: 'Ecco come si fa' })).toBeVisible();
  await page.getByRole('button', { name: 'Prossima domanda' }).click();

  const serie = page.getByText('Hai raggiunto 100 LP in Silver I.');
  const conferma = page.getByRole('button', { name: 'Conferma' });
  for (let i = 0; i < 40; i++) {
    await expect(serie.or(conferma)).toBeVisible();
    if (await serie.isVisible()) break;
    await rispondi(page, true);
    await page.getByRole('button', { name: 'Prossima domanda' }).click();
  }
  await expect(serie).toBeVisible();
});

test('nessuna pagina scorre in orizzontale e gli indirizzi sbagliati sono gestiti', async ({ page }) => {
  for (const percorso of ['', '#/lezione/A05', '#/allenamento/A05', '#/classificata']) {
    await page.goto(`./${percorso}`);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    const eccesso = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    expect([percorso, eccesso <= 0]).toEqual([percorso, true]);
  }
  await page.goto('./#/lezione/Z99');
  await expect(page.getByText('Questa pagina non esiste.')).toBeVisible();
});

test('si può rispondere solo con la tastiera', async ({ page }) => {
  await page.goto('./#/allenamento/A05');
  await expect(page.locator('math-field')).toBeFocused();
  await page.keyboard.type('999');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Non è corretta' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Un altro esercizio' })).toBeFocused();
});
