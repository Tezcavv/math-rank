import { expect, test } from 'vitest';
import { formule, GRIGLIA, leggiFormula, veraDisequazione } from '../controllo';
import { creaEsercizio } from '../index';
import { coefficienti, comePolinomio } from '../verifica/polinomio';
import { aNumero } from '../verifica/razionale';

/** Per ogni variante confronta l'opzione dichiarata con quella ricalcolata dal testo; tutte devono uscire spesso. */
function provaScelta(generatore: string, opzioni: number, ricalcola: (formula: string) => number) {
  const conteggi = Array<number>(opzioni).fill(0);
  for (let seme = 0; seme < 1000; seme++) {
    const { testo, risposta } = creaEsercizio(generatore, seme);
    const attesa = ricalcola(formule(testo).find((formula) => /[=<>]|\\[lg]e/.test(formula))!);
    expect([testo, risposta.modo === 'scelta' && risposta.corretta]).toEqual([testo, attesa]);
    conteggi[attesa]!++;
  }
  expect(Math.min(...conteggi)).toBeGreaterThan(20);
}

test('A11: numero di soluzioni di un sistema', () => {
  provaScelta('A11-quante-soluzioni', 3, (formula) => {
    const [[a, b, n], [c, d, f]] = formula
      .replace(/\\(begin|end)\{cases\}/g, '')
      .split('\\\\')
      .map((riga) => {
        const [sinistra, destra] = riga.split('=') as [string, string];
        const polinomio = comePolinomio(leggiFormula(sinistra)!)!;
        return [aNumero(polinomio.get('x')!), aNumero(polinomio.get('y')!), Number(destra)];
      }) as [[number, number, number], [number, number, number]];
    if (a * d !== b * c) return 0;
    return a * f === c * n ? 2 : 1;
  });
});

test('A12: numero di soluzioni di un’equazione di secondo grado', () => {
  provaScelta('A12-quante', 3, (formula) => {
    const [c, b, a] = coefficienti(comePolinomio(leggiFormula(formula.split('=')[0]!)!)!)!.map(aNumero) as [number, number, number];
    return Math.sign(b * b - 4 * a * c) + 1;
  });
});

test('A13: casi speciali', () => {
  provaScelta('A13-casi-speciali', 4, (formula) => {
    const letta = leggiFormula(formula)!;
    const vere = GRIGLIA.filter((x) => veraDisequazione(letta, new Map([['x', x]]))).length;
    return [GRIGLIA.length, 0, 1, GRIGLIA.length - 1].indexOf(vere);
  });
});
