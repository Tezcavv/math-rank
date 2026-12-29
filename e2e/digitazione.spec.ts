import { expect, test } from '@playwright/test';
import { runnerImport } from 'vite';
import type { RispostaAttesa } from '../src/exercises/verifica';
import { scrivi } from './aiuti';

/*
 * Che cosa produce davvero il campo quando si preme un tasto alla volta, e se la verifica lo capisce.
 * → è la freccia destra, per uscire da un esponente, una frazione o una radice.
 */
const forma = (valore: string, tipo: string, altro = {}): RispostaAttesa =>
  ({ modo: 'forma', valore, forma: { tipo, ...altro }, incognita: 'x' }) as RispostaAttesa;

const CASI: [tasti: string, attesa: RispostaAttesa][] = [
  ['-12', forma('-12', 'numero')],
  ['0,75', forma('0.75', 'decimale')],
  ['3/4', forma('\\frac{3}{4}', 'frazione-ridotta')],
  ['-3/4', forma('-\\frac{3}{4}', 'frazione-ridotta')],
  ['x=5', forma('5', 'numero')],
  ['2^12', forma('2^{12}', 'potenza', { base: '2' })],
  ['3^-2', forma('3^{-2}', 'potenza', { base: '3' })],
  ['3,2*10^-5', forma('0.000032', 'scientifica')],
  ['2^3→*3^2→*5', forma('360', 'fattori-primi')],
  ['3x^2→-5x+2', forma('3x^2-5x+2', 'polinomio')],
  ['-6x^3→y^4', forma('-6x^3y^4', 'polinomio')],
  ['2(x-2)(x+2)', forma('2x^2-8', 'fattorizzata', { fattori: 2 })],
  ['3x(x+2)^2', forma('3x(x+2)^2', 'fattorizzata', { fattori: 3 })],
  ['(x-3)/(x+2)', forma('\\frac{x-3}{x+2}', 'frazione-algebrica')],
  ['6sqrt2', forma('6\\sqrt{2}', 'radicale')],
  ['5+2sqrt6', forma('5+2\\sqrt{6}', 'radicale')],
  ['2;-1', { modo: 'coppia', valori: ['2', '-1'], incognite: ['x', 'y'] }],
  ['x=2;x=-1/2', { modo: 'insieme', valori: ['2', '-\\frac12'], incognita: 'x' }],
  ['20%', { modo: 'forma', valore: '20', forma: { tipo: 'numero' }, percentuale: true }],
  ['x>3', { modo: 'disequazione', soluzione: 'x>3', incognita: 'x' }],
  ['x>=-3/2', { modo: 'disequazione', soluzione: 'x\\ge-\\frac32', incognita: 'x' }],
  ['-2<x<=5', { modo: 'disequazione', soluzione: '-2<x\\le5', incognita: 'x' }],
  ['n/4→+7', { modo: 'equivalente', valore: '\\frac{n}{4}+7' }],
  ['4(n-7)', { modo: 'equivalente', valore: '4n-28' }],
  ['2k+3', { modo: 'equivalente', valore: '2k+3' }],
];

// A gruppi, così le prove girano in parallelo.
const PER_GRUPPO = 5;
for (let inizio = 0; inizio < CASI.length; inizio += PER_GRUPPO) {
  const gruppo = CASI.slice(inizio, inizio + PER_GRUPPO);
  test(`digitate e capite: ${gruppo.map(([tasti]) => tasti).join('  ')}`, async ({ page }) => {
    const { module } = await runnerImport<typeof import('../src/exercises/verifica')>('./src/exercises/verifica/index.ts');
    await page.goto('./#/allenamento/A09');
    const campo = page.locator('math-field');
    const esiti: unknown[] = [];
    for (const [tasti, attesa] of gruppo) {
      // Come fa CampoRisposta quando la domanda chiede una potenza.
      await campo.evaluate((elemento, attivo) => {
        (elemento as HTMLElement & { smartSuperscript: boolean }).smartSuperscript = attivo;
      }, !module.chiedeEsponente(attesa));
      const [primo = '', ...altri] = tasti.split('→');
      await scrivi(page, primo);
      for (const pezzo of altri) {
        await campo.press('ArrowRight');
        await campo.pressSequentially(pezzo);
      }
      const latex = await campo.evaluate((elemento) => (elemento as HTMLElement & { value: string }).value);
      const { esito } = module.verifica(attesa, latex);
      if (esito !== 'corretta') esiti.push([tasti, latex, module.verifica(attesa, latex)]);
    }
    expect(esiti).toEqual([]);
  });
}
