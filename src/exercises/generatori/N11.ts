import testi from '../../../content/it/numeri/N11.json';
import { intero, scegli } from '../../domain/casuale';
import { generatore, inForma, num, par, testiEsercizi } from '../aiuti';

const t = testiEsercizi(testi);

const scientifica = (mantissa: number, esponente: number) => `${num(mantissa)} \\cdot 10^{${esponente}}`;

/** Scrive per esteso cifre · 10^esponente lavorando sulle cifre, senza errori di virgola mobile. */
function perEsteso(cifre: number, esponente: number, migliaia = '\\,'): string {
  const testo = String(cifre);
  if (esponente >= 0) return (testo + '0'.repeat(esponente)).replace(/\B(?=(\d{3})+$)/g, migliaia);
  const allineato = testo.padStart(1 - esponente, '0');
  const taglio = allineato.length + esponente;
  return `${allineato.slice(0, taglio)}{,}${allineato.slice(taglio)}`;
}

/** Mantissa con una cifra decimale, espressa in decimi (32 = 3,2), senza lo zero finale. */
const inDecimi = (casuale: () => number) => intero(casuale, 1, 9) * 10 + intero(casuale, 1, 9);

const comeScientifica = (valore: string) => inForma(valore, { tipo: 'scientifica' });

export const GENERATORI_N11 = [
  generatore('N11-scrivi', 1130, (casuale) => {
    const decimi = inDecimi(casuale);
    const n = intero(casuale, 3, 8);
    const grande = casuale() < 0.5;
    const e = grande ? perEsteso(decimi, n - 1) : perEsteso(decimi, -n - 1);
    const valore = scientifica(decimi / 10, grande ? n : -n);
    return {
      testo: t('scrivi', { e }),
      risposta: comeScientifica(valore),
      soluzione: t(grande ? 'grande.sol' : 'piccolo.sol', { n, e, valore }),
    };
  }),
  generatore('N11-leggi', 1160, (casuale) => {
    const decimi = inDecimi(casuale);
    const n = intero(casuale, 2, 6);
    const grande = casuale() < 0.4;
    const esp = grande ? n : -n;
    const e = scientifica(decimi / 10, esp);
    return {
      testo: t('leggi', { e }),
      risposta: inForma(perEsteso(decimi, esp - 1, ''), { tipo: 'decimale' }),
      soluzione: t('leggi.sol', {
        esp, n, e, verso: t(grande ? 'destra' : 'sinistra'), valore: perEsteso(decimi, esp - 1),
      }),
    };
  }),
  generatore('N11-prodotto', 1250, (casuale) => {
    const [a, b] = [scegli(casuale, [12, 15, 21, 25, 30, 32, 40, 45, 60, 70, 80]), intero(casuale, 2, 8)];
    const [m, n] = [intero(casuale, 2, 8), -intero(casuale, 2, 9)];
    const [p, q] = casuale() < 0.5 ? [m, n] : [n, m];
    const e = `(${scientifica(a / 10, p)}) \\cdot (${scientifica(b, q)})`;
    const mantissa = (a * b) / 10;
    const uniti = scientifica(mantissa, p + q);
    const soluzione = t('prodotto.sol', { passaggi: `${e} = (${num(a / 10)} \\cdot ${b}) \\cdot 10^{${p + q}} = ${uniti}` });
    if (mantissa < 10) return { testo: t('prodotto', { e }), risposta: comeScientifica(uniti), soluzione };
    const valore = scientifica(mantissa / 10, p + q + 1);
    return {
      testo: t('prodotto', { e }),
      risposta: comeScientifica(valore),
      soluzione: `${soluzione}\n\n${t('normalizza', { m: num(mantissa), passaggi: `${uniti} = ${valore}` })}`,
    };
  }),
  generatore('N11-problema', 1350, (casuale) => {
    const quoto = scegli(casuale, [12, 14, 15, 16, 18, 20, 22, 24, 25, 28, 30, 32]);
    const luce = casuale() < 0.5;
    const divisore = luce ? 3 : scegli(casuale, [2, 3, 4]);
    const [expTotale, expUnita] = luce ? [intero(casuale, 7, 13), 5] : [-intero(casuale, 1, 3), -intero(casuale, 5, 6)];
    // Dividendo tra 1 e 10: il quoziente può andare scritto con una potenza in meno.
    const decimi = quoto * divisore;
    if (decimi >= 100) return componi(decimi / 100, divisore, expTotale, expUnita, quoto / 100, luce);
    return componi(decimi / 10, divisore, expTotale, expUnita, quoto / 10, luce);
  }),
  generatore('N11-potenza', 1440, (casuale) => {
    // (a · 10^m)² : (b · 10^n), con a² : b che ha al massimo due decimali.
    const [a, b] = scegli(casuale, [[4, 2], [4, 8], [6, 9], [6, 4], [6, 5], [4, 5], [3, 5], [3, 2], [5, 2], [9, 6], [7, 5], [9, 5], [6, 3], [8, 5], [2, 5]] as const);
    const m = scegli(casuale, [-6, -5, -4, -3, -2, 3, 4, 5, 6, 7]);
    const n = scegli(casuale, [-6, -5, -4, -3, 2, 3, 4, 5]);
    const e = `(${scientifica(a, m)})^2 : (${scientifica(b, n)})`;
    const [quoto, esponente] = [(a * a) / b, 2 * m - n];
    const uniti = scientifica(quoto, esponente);
    const valore = quoto >= 10 ? scientifica(quoto / 10, esponente + 1) : quoto < 1 ? scientifica(quoto * 10, esponente - 1) : uniti;
    return {
      testo: t('prodotto', { e }),
      risposta: comeScientifica(valore),
      soluzione: t('potenza.sol', {
        quadrato: `(${scientifica(a, m)})^2 = ${a}^2 \\cdot 10^{2 \\cdot ${par(m)}} = ${a * a} \\cdot 10^{${2 * m}}`,
        passaggi: `(${a * a} : ${b}) \\cdot 10^{${2 * m}-${par(n)}} = ${uniti}${valore === uniti ? '' : ` = ${valore}`}`,
      }),
    };
  }),
];

function componi(totale: number, divisore: number, expTotale: number, expUnita: number, quoto: number, luce: boolean) {
  const [d, u] = [scientifica(totale, expTotale), scientifica(divisore, expUnita)];
  const e = expTotale - expUnita;
  const uniti = scientifica(quoto, e);
  const passaggi = `\\frac{${d}}{${u}} = \\frac{${num(totale)}}{${divisore}} \\cdot 10^{${expTotale}-${par(expUnita)}} = ${uniti}`;
  const valore = quoto < 1 ? scientifica(quoto * 10, e - 1) : uniti;
  return {
    testo: t(luce ? 'luce' : 'cellule', { d, u }),
    risposta: comeScientifica(valore),
    soluzione: t('divisione.sol', { u, passaggi: quoto < 1 ? `${passaggi} = ${valore}` : passaggi }),
  };
}
