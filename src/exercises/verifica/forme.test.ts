import { describe, expect, test } from 'vitest';
import { verifica, type Forma, type RispostaAttesa } from './index';

const prova = (attesa: RispostaAttesa, risposta: string) => {
  const esito = verifica(attesa, risposta);
  return esito.esito === 'non-interpretabile' ? esito.motivo : esito.esito;
};
const tutte = (attesa: RispostaAttesa, esito: string, risposte: string[]) => {
  for (const risposta of risposte) expect([risposta, prova(attesa, risposta)]).toEqual([risposta, esito]);
};

describe('forme richieste', () => {
  test.each<[string, Forma, string[], string[], string[]]>([
    ['12', { tipo: 'numero' }, ['12', '12,0', 'x=12'], ['3\\cdot4', '\\sqrt{144}', '\\frac{24}{2}'], ['13']],
    ['-0.75', { tipo: 'numero' }, ['-0,75', '-\\frac34'], ['-\\frac68', '\\frac34-1,5'], ['0,75']],
    ['-0.75', { tipo: 'decimale' }, ['-0,75', '-0{,}750'], ['-\\frac34'], ['0,75']],
    ['2^7', { tipo: 'potenza', base: '2' }, ['2^7', '2^{7}'], ['128', '2^3\\cdot2^4', '4^{\\frac72}'], ['2^8', '7^2']],
    ['3^{-2}', { tipo: 'potenza', base: '3' }, ['3^{-2}'], ['\\frac19', '9^{-1}', '\\frac{1}{3^2}'], ['3^2']],
    ['320000', { tipo: 'scientifica' }, ['3,2\\cdot10^5', '3,2\\times10^{5}', '3{,}20\\cdot10^5'], ['320000', '32\\cdot10^4', '0,32\\cdot10^6'], ['3,2\\cdot10^4']],
    ['0.00007', { tipo: 'scientifica' }, ['7\\cdot10^{-5}'], ['0,00007', '\\frac{7}{10^5}'], ['7\\cdot10^{-4}']],
    ['360', { tipo: 'fattori-primi' }, ['2^3\\cdot3^2\\cdot5', '5\\cdot2^3\\cdot3^2', '2\\cdot2\\cdot2\\cdot3\\cdot3\\cdot5'], ['360', '8\\cdot9\\cdot5', '2^3\\cdot45', '4^{\\frac32}\\cdot45'], ['2^2\\cdot3^2\\cdot5']],
    ['3x^2-5x+2', { tipo: 'polinomio' }, ['3x^2-5x+2', '2+3x^2-5x', '-5x+2+3x^2'], ['(3x-2)(x-1)', '3x^2-4x-x+2', '3x\\cdot x-5x+2', '3(x^2)-5x+3-1'], ['3x^2+5x+2']],
    ['6x^3y', { tipo: 'polinomio' }, ['6x^3y', '6yx^3'], ['2\\cdot3x^3y', '6x^2yx', '(2x)(3x^2y)'], ['6x^2y']],
    ['\\frac{x}{2}-\\frac34', { tipo: 'polinomio' }, ['\\frac{x}{2}-\\frac34', '\\frac12x-0,75'], ['\\frac{2x-3}{4}'], ['x-3']],
    ['2x^2-8', { tipo: 'fattorizzata', fattori: 2 }, ['2(x-2)(x+2)', '2(x+2)(x-2)', '-2(2-x)(x+2)', '(x-2)\\cdot2(x+2)'], ['2(x^2-4)', '2x^2-8', '(2x-4)(x+2)', '(x-2)(2x+4)'], ['2(x-2)^2']],
    ['x^3+4x^2+4x', { tipo: 'fattorizzata', fattori: 3 }, ['x(x+2)^2', 'x(x+2)(x+2)', '(2+x)^2x'], ['x(x^2+4x+4)', '(x^2+2x)(x+2)'], ['x(x-2)^2']],
    ['6x^2+9x', { tipo: 'fattorizzata', fattori: 2 }, ['3x(2x+3)'], ['x(6x+9)', '3(2x^2+3x)'], ['3x(2x+9)']],
    ['\\frac{x-3}{x+2}', { tipo: 'frazione-algebrica' }, ['\\frac{x-3}{x+2}', '(x-3)/(x+2)', '-\\frac{3-x}{x+2}'], ['\\frac{x^2-3x}{x(x+2)}', '\\frac{2x-6}{2x+4}', '1-\\frac{5}{x+2}'], ['\\frac{x+3}{x+2}']],
    ['6\\sqrt2', { tipo: 'radicale' }, ['6\\sqrt2', '\\sqrt2\\cdot6'], ['\\sqrt{72}', '3\\sqrt8', '2\\cdot3\\sqrt2', '\\frac{12}{\\sqrt2}', '5\\sqrt2+\\sqrt2'], ['6\\sqrt3', '8,49']],
    ['5+2\\sqrt6', { tipo: 'radicale' }, ['5+2\\sqrt6', '2\\sqrt6+5'], ['2+3+2\\sqrt6', '(\\sqrt2+\\sqrt3)^2', '5+2\\sqrt2\\sqrt3'], ['5-2\\sqrt6']],
    ['\\frac{3\\sqrt5}{5}', { tipo: 'radicale' }, ['\\frac{3\\sqrt5}{5}', '\\frac35\\sqrt5'], ['\\frac{3}{\\sqrt5}'], ['3\\sqrt5']],
    ['3\\sqrt[3]{2}', { tipo: 'radicale' }, ['3\\sqrt[3]{2}'], ['\\sqrt[3]{54}'], ['3\\sqrt2']],
  ])('%s come %o', (valore, forma, giuste, formaSbagliata, errate) => {
    const attesa: RispostaAttesa = { modo: 'forma', valore, forma, incognita: 'x' };
    // "x = ..." ha senso solo se il risultato è un numero.
    tutte(attesa, 'corretta', giuste);
    tutte(attesa, 'forma-sbagliata', formaSbagliata);
    tutte(attesa, 'errata', errate);
  });
});

test('multipli di π: 25π resta esatto', () => {
  const attesa: RispostaAttesa = { modo: 'forma', valore: '25\\pi', forma: { tipo: 'pi-greco' } };
  tutte(attesa, 'corretta', ['25\\pi', '\\pi\\cdot25', '25\\cdot\\pi', '25π']);
  tutte(attesa, 'forma-sbagliata', ['5\\cdot5\\pi', '5^2\\pi', '78,5', '78,54']);
  tutte(attesa, 'errata', ['10\\pi', '25', '80', '25\\pi^2']);
  tutte({ modo: 'forma', valore: '\\pi', forma: { tipo: 'pi-greco' } }, 'corretta', ['\\pi', '1\\pi']);
});

test('un angolo si può scrivere con il simbolo dei gradi', () => {
  const attesa: RispostaAttesa = { modo: 'forma', valore: '40', forma: { tipo: 'numero' } };
  tutte(attesa, 'corretta', ['40', '40°', '40^\\circ', '40^{\\circ}', '40\\degree']);
  tutte(attesa, 'errata', ['50°']);
});

test('percentuale: accetta il numero con o senza simbolo', () => {
  const attesa: RispostaAttesa = { modo: 'forma', forma: { tipo: 'numero' }, valore: '20', percentuale: true };
  tutte(attesa, 'corretta', ['20', '20\\%', '20 %', '20,0\\%']);
  tutte(attesa, 'errata', ['0,2', '25\\%']);
});

test('coppia ordinata', () => {
  const attesa: RispostaAttesa = { modo: 'coppia', valori: ['2', '-\\frac12'], incognite: ['x', 'y'] };
  tutte(attesa, 'corretta', ['2;-\\frac12', '(2;-0,5)', '\\left(2;-0{,}5\\right)', 'x=2;y=-0,5', 'y=-0,5;x=2']);
  tutte(attesa, 'errata', ['-0,5;2', '2;0,5', 'x=-0,5;y=2']);
  tutte(attesa, 'coppia', ['2', 'x=2', '2;3;4', '2,-1']);
  tutte(attesa, 'vuota', ['', '2;']);
  tutte(attesa, 'illeggibile', ['x=2;x=3']);
});

describe('disequazione', () => {
  const con = (soluzione: string): RispostaAttesa => ({ modo: 'disequazione', soluzione, incognita: 'x' });
  test.each<[string, string[], string[]]>([
    ['x>3', ['x>3', '3<x', 'x>\\frac62', 'x>3{,}0'], ['x\\ge3', 'x<3', 'x>2', 'x>3{,}0001', 'x>3\\land x<100']],
    ['x\\le-\\frac12', ['x\\le-0,5', 'x\\leq-\\frac{1}{2}', '-0,5\\ge x', 'x\\leqslant-\\frac12'], ['x<-\\frac12', 'x\\ge-0,5']],
    ['-2<x\\le5', ['-2<x\\le5', '5\\ge x>-2', 'x>-2\\land x\\le5'], ['-2<x<5', 'x>-2', '-2<x\\le6', 'x>-2\\lor x\\le5']],
    ['x<1\\lor x>3', ['x<1\\lor x>3', 'x>3\\lor x<1', '3<x\\lor 1>x'], ['1<x<3', 'x\\le1\\lor x\\ge3', 'x<1', 'x<\\sqrt2\\lor x>3']],
  ])('%s', (soluzione, giuste, errate) => {
    tutte(con(soluzione), 'corretta', giuste);
    tutte(con(soluzione), 'errata', errate);
  });

  test('se non è risolta non conta come errore', () => {
    tutte(con('x>3'), 'disequazione-non-risolta', ['3', '2x>6', 'x>3x', 'x=3', 'x-3>0', 'y>3', '5>3']);
    tutte(con('x>3'), 'illeggibile', ['x>', 'x>3,x<5']);
    tutte(con('x>3'), 'vuota', ['']);
  });
});
