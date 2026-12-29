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
  generatore('N11-scrivi', 1220, (casuale) => {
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
  generatore('N11-leggi', 1270, (casuale) => {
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
  generatore('N11-prodotto', 1380, (casuale) => {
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
  generatore('N11-problema', 1480, (casuale) => {
    const quoto = scegli(casuale, [12, 14, 15, 16, 18, 20, 22, 24, 25, 28, 30, 32]);
    const luce = casuale() < 0.5;
    const divisore = luce ? 3 : scegli(casuale, [2, 3, 4]);
    const [expTotale, expUnita] = luce ? [intero(casuale, 7, 13), 5] : [-intero(casuale, 1, 3), -intero(casuale, 5, 6)];
    // Dividendo tra 1 e 10: il quoziente può andare scritto con una potenza in meno.
    const decimi = quoto * divisore;
    if (decimi >= 100) return componi(decimi / 100, divisore, expTotale, expUnita, quoto / 100, luce);
    return componi(decimi / 10, divisore, expTotale, expUnita, quoto / 10, luce);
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
