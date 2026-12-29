import { describe, expect, test } from 'vitest';
import { verifica, type RispostaAttesa } from './index';

/** Esito in breve: per le risposte non interpretabili, il motivo. */
const prova = (attesa: RispostaAttesa, risposta: string) => {
  const esito = verifica(attesa, risposta);
  return esito.esito === 'non-interpretabile' ? esito.motivo : esito.esito;
};
const equivalente = (valore: string, incognita?: string): RispostaAttesa => ({
  modo: 'equivalente',
  valore,
  ...(incognita && { incognita }),
});

describe('equivalente: numeri', () => {
  test.each([
    ['\\frac12', ['\\frac{1}{2}', '\\frac12', '1/2', '1:2', '0,5', '0{,}5', '0.5', '.5', '0,50', '\\frac{2}{4}', '\\frac{-1}{-2}', '50\\%', '2^{-1}', '\\left(\\frac{1}{2}\\right)', '\\frac{0,5}{1}', '1-\\frac12', '4^{-\\frac12}']],
    ['-\\frac34', ['-\\frac{3}{4}', '\\frac{-3}{4}', '\\frac{3}{-4}', '-3/4', '-0,75', '−0,75', '-(3/4)', '-\\frac{6}{8}']],
    ['3', ['3', '+3', '--3', '3,0', '\\frac{6}{2}', '\\frac{9}{3}', '\\sqrt{9}', '1+4:2', '\\sqrt3\\cdot\\sqrt3', '|-3|', '03']],
    ['1000', ['1000', '1 000', '1\\,000', '10^3', '1000,0']],
    ['1234567', ['1234567', '1 234 567']],
    ['\\frac13', ['1/3', '0,\\overline{3}', '0{,}\\overline{3}', '0,\\bar{3}']],
    ['1', ['0,\\overline{9}']],
    ['2\\sqrt2', ['2\\sqrt{2}', '\\sqrt{8}', '\\sqrt8', '\\frac{4}{\\sqrt{2}}', '8^{\\frac12}', '2^{\\frac32}', '2^{1,5}']],
    ['-2', ['\\sqrt[3]{-8}', '-2']],
    ['0', ['0', '-0', '0,0', '\\frac{0}{5}']],
  ])('accetta tutte le scritture di %s', (valore, risposte) => {
    for (const risposta of risposte) {
      expect([risposta, prova(equivalente(valore), risposta)]).toEqual([risposta, 'corretta']);
    }
  });

  test.each([
    ['\\frac13', ['0,33', '0,3333333333333333', '\\frac{3}{1}', '-\\frac13']],
    ['2\\sqrt2', ['2,828427124746190', '2,82', '\\sqrt{2}', '4']],
    ['0.1', ['0,10000000000000001', '1', '0,01']],
    ['9007199254740993', ['9007199254740992']],
    ['4', ['-2^2', '(1+6):2', '-4']],
  ])('rifiuta i valori vicini ma diversi da %s', (valore, risposte) => {
    for (const risposta of risposte) {
      expect([risposta, prova(equivalente(valore), risposta)]).toEqual([risposta, 'errata']);
    }
  });
});

describe('una risposta dubbia o incompleta non è mai un errore', () => {
  test.each([
    ['', 'vuota'],
    ['   ', 'vuota'],
    ['2\\frac{1}{2}', 'numero-misto'],
    ['2 \\frac12', 'numero-misto'],
    ['1.000', 'punto-migliaia'],
    ['1.234{,}5', 'punto-migliaia'],
    ['12.345.678', 'punto-migliaia'],
    ['1/2x', 'frazione-ambigua'],
    ['\\frac{3}{0}', 'non-definita'],
    ['0^0', 'non-definita'],
    ['\\sqrt{-4}', 'non-definita'],
    ['3x', 'incognita-di-troppo'],
    ['\\frac{}{2}', 'illeggibile'],
    ['\\frac{\\placeholder{}}{2}', 'illeggibile'],
    ['3^{}', 'illeggibile'],
    ['5{,}', 'illeggibile'],
    [',5', 'illeggibile'],
    ['1,5,2', 'illeggibile'],
    ['2 3', 'illeggibile'],
    ['3-', 'illeggibile'],
    ['(3', 'illeggibile'],
    ['3)', 'illeggibile'],
    ['\\pm3', 'illeggibile'],
    ['3!', 'illeggibile'],
    ['x>3', 'illeggibile'],
    ['x\\ne3', 'illeggibile'],
    ['5\\text{ cm}', 'illeggibile'],
    ['\\text{non so}', 'illeggibile'],
    ['\\infty', 'illeggibile'],
    ['2^{1000000000}', 'illeggibile'],
    ['x=5', 'illeggibile'],
    ['9'.repeat(500), 'illeggibile'],
  ])('%s: %s', (risposta, motivo) => {
    expect(prova(equivalente('5'), risposta)).toBe(motivo);
  });
});

describe('soluzione di un’equazione', () => {
  test('accetta il valore da solo o con l’incognita', () => {
    for (const risposta of ['3', 'x=3', '3=x', 'x = \\frac{6}{2}', 'x=3{,}0']) {
      expect([risposta, prova(equivalente('3', 'x'), risposta)]).toEqual([risposta, 'corretta']);
    }
    expect(prova(equivalente('3', 'x'), 'x=-3')).toBe('errata');
  });

  test.each(['y=3', '2x=6', 'x=3=3', 'x=', '3=3'])('%s non è interpretabile', (risposta) => {
    expect(prova(equivalente('3', 'x'), risposta)).toBe('illeggibile');
  });

  test('x = x + 0 non è una soluzione', () => {
    expect(prova(equivalente('3', 'x'), 'x=x+0')).toBe('incognita-di-troppo');
  });
});

describe('equivalente: espressioni con lettere', () => {
  test.each([
    ['x^2-1', ['(x+1)(x-1)', '-1+x^2', 'x\\cdot x-1', '\\frac{(x^2-1)(x-5)}{x-5}', '\\left(x-1\\right)\\left(1+x\\right)']],
    ['\\frac{x}{2}', ['\\frac12x', '0,5x', 'x/2', '\\frac{1}{2}x', '\\frac{x^2}{2x}']],
    ['2a+3b', ['3b+2a', 'a+a+3b', '2(a+b)+b']],
    ['|x|', ['\\sqrt{x^2}']],
    ['\\sqrt{x}', ['x^{\\frac12}', '\\frac{x}{\\sqrt x}']],
  ])('riconosce le forme di %s', (valore, risposte) => {
    for (const risposta of risposte) {
      expect([risposta, prova(equivalente(valore), risposta)]).toEqual([risposta, 'corretta']);
    }
  });

  test.each([
    ['x^2-1', ['x^2+1', '(x-1)^2', 'x^2', '3']],
    ['(a+b)^2', ['a^2+b^2']],
    ['2a+3b', ['5ab', '3a+2b']],
    ['|x|', ['x']],
  ])('distingue %s dagli errori tipici', (valore, risposte) => {
    for (const risposta of risposte) {
      expect([risposta, prova(equivalente(valore), risposta)]).toEqual([risposta, 'errata']);
    }
  });

  test('una lettera estranea viene segnalata', () => {
    expect(prova(equivalente('x+1'), 'y+1')).toBe('incognita-di-troppo');
  });
});

test('forma: chiede la frazione ridotta ai minimi termini', () => {
  const casi: [string, string[], string][] = [
    ['\\frac12', ['\\frac{1}{2}', '1/2', 'x=\\frac12', '(\\frac12)'], 'corretta'],
    ['\\frac12', ['\\frac{2}{4}', '0,5', '\\frac{-1}{-2}', '1-\\frac12', '\\frac{1,0}{2}'], 'forma-sbagliata'],
    ['\\frac12', ['\\frac{2}{1}', '\\frac{3}{4}'], 'errata'],
    ['-\\frac34', ['-\\frac34', '\\frac{-3}{4}'], 'corretta'],
    ['-\\frac34', ['\\frac{3}{-4}', '-\\frac68', '--\\frac{-3}{4}'], 'forma-sbagliata'],
    ['4', ['4'], 'corretta'],
    ['4', ['\\frac41', '\\frac82'], 'forma-sbagliata'],
  ];
  for (const [valore, risposte, esito] of casi) {
    for (const risposta of risposte) {
      const attesa: RispostaAttesa = { modo: 'forma', forma: { tipo: 'frazione-ridotta' }, valore, incognita: 'x' };
      expect([risposta, prova(attesa, risposta)]).toEqual([risposta, esito]);
    }
  }
});

test('approssimata: la tolleranza comprende gli estremi', () => {
  const attesa: RispostaAttesa = { modo: 'approssimata', valore: '1.41', tolleranza: '0.01' };
  for (const risposta of ['1,41', '1,4', '1,42', '\\frac{141}{100}']) {
    expect([risposta, prova(attesa, risposta)]).toEqual([risposta, 'corretta']);
  }
  for (const risposta of ['1,39', '1,4200001', '-1,41', '2']) {
    expect([risposta, prova(attesa, risposta)]).toEqual([risposta, 'errata']);
  }
  expect(prova(attesa, '\\sqrt2')).toBe('forma-sbagliata');
  expect(prova(attesa, 'x')).toBe('incognita-di-troppo');
});

describe('insieme', () => {
  const attesa: RispostaAttesa = { modo: 'insieme', valori: ['2', '-\\frac32'], incognita: 'x' };

  test.each([
    '2;-\\frac32',
    '-1,5;2',
    'x=2;x=-1{,}5',
    'x=2\\lor x=-\\frac{3}{2}',
    '\\left\\{2;-1,5\\right\\}',
    '\\{2;-1,5\\}',
    '2;2;-1,5',
  ])('accetta %s', (risposta) => expect(prova(attesa, risposta)).toBe('corretta'));

  test.each(['2', '2;1,5', '2;-1,5;3', '-1,5;-1,5'])('rifiuta %s', (risposta) =>
    expect(prova(attesa, risposta)).toBe('errata'),
  );

  test.each([
    ['2;', 'vuota'],
    ['7;\\frac{1}{}', 'illeggibile'],
    ['2,-1', 'illeggibile'],
  ])('%s non è interpretabile', (risposta, motivo) => expect(prova(attesa, risposta)).toBe(motivo));
});

test('scelta multipla', () => {
  const attesa: RispostaAttesa = { modo: 'scelta', opzioni: ['a', 'b', 'c'], corretta: 1 };
  expect([prova(attesa, '1'), prova(attesa, '0'), prova(attesa, '')]).toEqual(['corretta', 'errata', 'vuota']);
});
