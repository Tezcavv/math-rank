import testi from '../../../content/it/numeri/N02.json';
import { intero, scegli } from '../../domain/casuale';
import { generatore, inForma, risultato, testiEsercizi } from '../aiuti';

const t = testiEsercizi(testi);

const comePotenza = (base: number, esponente: number) =>
  inForma(`${base}^{${esponente}}`, { tipo: 'potenza', base: String(base) });

/** Esponente massimo per avere un risultato ragionevole a mano. */
const ESPONENTE_MASSIMO: Record<number, number> = { 2: 8, 3: 5, 4: 4, 5: 4, 10: 6 };

export const GENERATORI_N02 = [
  generatore('N02-calcola', 920, (casuale) => {
    const base = intero(casuale, 2, 15);
    const esponente = intero(casuale, 2, ESPONENTE_MASSIMO[base] ?? (base < 10 ? 3 : 2));
    const fattori = Array.from({ length: esponente }, () => base).join(' \\cdot ');
    const valore = base ** esponente;
    return {
      testo: t('calcola', { e: `${base}^{${esponente}}` }),
      risposta: risultato(valore),
      soluzione: t('calcola.sol', { passaggi: `${base}^{${esponente}} = ${fattori} = ${valore}` }),
    };
  }),

  generatore('N02-stessa-base', 1020, (casuale) => {
    const base = intero(casuale, 2, 12);
    const [m, n] = [intero(casuale, 2, 9), intero(casuale, 2, 6)];
    const caso = scegli(casuale, ['prodotto', 'quoziente', 'potenza'] as const);
    const [e, conto, esponente] = {
      prodotto: [`${base}^{${m}} \\cdot ${base}^{${n}}`, `${m}+${n}`, m + n] as const,
      quoziente: [`${base}^{${m + n}} : ${base}^{${n}}`, `${m + n}-${n}`, m] as const,
      potenza: [`(${base}^{${m}})^{${n}}`, `${m} \\cdot ${n}`, m * n] as const,
    }[caso];
    return {
      testo: t('unaPotenza', { base, e }),
      risposta: comePotenza(base, esponente),
      soluzione: t(`${caso}.sol`, { passaggi: `${e} = ${base}^{${conto}} = ${base}^{${esponente}}` }),
    };
  }),

  generatore('N02-stesso-esponente', 1080, (casuale) => {
    const [a, b] = [intero(casuale, 2, 9), intero(casuale, 2, 9)];
    const n = intero(casuale, 2, 9);
    const [e, conto, base] =
      casuale() < 0.5
        ? ([`${a}^{${n}} \\cdot ${b}^{${n}}`, `(${a} \\cdot ${b})^{${n}}`, a * b] as const)
        : ([`${a * b}^{${n}} : ${b}^{${n}}`, `(${a * b} : ${b})^{${n}}`, a] as const);
    return {
      testo: t('unaPotenza', { base, e }),
      risposta: comePotenza(base, n),
      soluzione: t('stessoEsponente.sol', { passaggi: `${e} = ${conto} = ${base}^{${n}}` }),
    };
  }),

  generatore('N02-espressione', 1160, (casuale) => {
    // [(b^m)^n · b^p] : b^q
    const base = intero(casuale, 2, 10);
    const [m, n, p] = [intero(casuale, 2, 4), intero(casuale, 2, 4), intero(casuale, 2, 5)];
    const esponente = intero(casuale, 2, m * n + p - 2);
    const q = m * n + p - esponente;
    const e = `[(${base}^{${m}})^{${n}} \\cdot ${base}^{${p}}] : ${base}^{${q}}`;
    const secondo = `[${base}^{${m * n}} \\cdot ${base}^{${p}}] : ${base}^{${q}}`;
    const terzo = `${base}^{${m * n + p}} : ${base}^{${q}}`;
    return {
      testo: t('unaPotenza', { base, e }),
      risposta: comePotenza(base, esponente),
      soluzione: t('espressione.sol', { passaggi: `${e} = ${secondo} = ${terzo} = ${base}^{${esponente}}` }),
    };
  }),
];
