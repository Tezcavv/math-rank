import testi from '../../../content/it/geometria/G07.json';
import { intero, scegli } from '../../domain/casuale';
import { daA, generatore, risultato, testiEsercizi } from '../aiuti';
import { angoliVicini, angolo, figura } from '../figure';

const t = testiEsercizi(testi);

export const GENERATORI_G07 = [
  // Tre possibilità: indovinando si vince una volta su tre.
  generatore(
    'G07-tipo',
    710,
    (casuale) => {
      const gradi = scegli(casuale, [...daA(4, 17), ...daA(19, 34), 18, 18].map((n) => 5 * n));
      const corretta = gradi < 90 ? 0 : gradi === 90 ? 1 : 2;
      const opzioni = [t('acuto'), t('retto'), t('ottuso')];
      return {
        testo: t('tipo', { gradi }),
        figura: figura(t('tipo.fig', { gradi }), angolo(gradi)),
        risposta: { modo: 'scelta', opzioni, corretta },
        soluzione: t(`tipo.sol.${corretta}` as 'tipo.sol.0', { gradi }),
      };
    },
    false,
  ),
  generatore('G07-manca-al-retto', 725, (casuale) => {
    const a = intero(casuale, 8, 82);
    return {
      testo: t('manca', { a }),
      figura: figura(t('manca.fig', { a }), angoliVicini([a, 90 - a], [`${a}°`, '?'])),
      risposta: risultato(90 - a),
      soluzione: t('manca.sol', { a, valore: 90 - a }),
    };
  }),
  generatore('G07-giri', 755, (casuale) => {
    const [giri, quarti] = [intero(casuale, 1, 9), intero(casuale, 1, 3)];
    return {
      testo: t(giri === 1 ? 'giro' : 'giri', { giri, resto: t(`quarti.${quarti}` as 'quarti.1'), chi: t(scegli(casuale, ['ruota', 'lancetta'] as const)) }),
      risposta: risultato(4 * giri + quarti),
      soluzione: t('giri.sol', { giri, quarti, p: 4 * giri, valore: 4 * giri + quarti }),
    };
  }),
  generatore('G07-spicchi', 780, (casuale) => {
    const intera = scegli(casuale, [90, 180, 360]);
    const n = scegli(casuale, daA(2, 12).filter((k) => intera % k === 0));
    const k = intero(casuale, 1, n - 1);
    const chiave = `intera.${intera}` as 'intera.90';
    return {
      testo: t(k === 1 ? 'spicchio' : 'spicchi', { nome: t(chiave), n, k }),
      risposta: risultato((k * intera) / n),
      soluzione: t(k === 1 ? 'spicchio.sol' : 'spicchi.sol', { intera, n, k, uno: intera / n, valore: (k * intera) / n }),
    };
  }),
  generatore('G07-tre-angoli', 830, (casuale) => {
    const [a, b] = [intero(casuale, 15, 55), intero(casuale, 95, 170)];
    return {
      testo: t('confronta', { a, b }),
      risposta: risultato(b - 90 + (90 - a)),
      soluzione: t('confronta.sol', { a, b, valore: b - a }),
    };
  }),
];
