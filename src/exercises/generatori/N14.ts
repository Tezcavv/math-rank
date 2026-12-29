import testi from '../../../content/it/numeri/N14.json';
import { intero, mescola, scegli } from '../../domain/casuale';
import { conSegno, daA, generatore, poli, ridotta, risultato, testiEsercizi } from '../aiuti';
import { frazioneLatex, lineare } from '../latex';
import { opposto, razionale, somma, uguali } from '../verifica/razionale';

const t = testiEsercizi(testi);

export const GENERATORI_N14 = [
  generatore('N14-espressione', 1530, (casuale) => {
    const [a, b] = [intero(casuale, 1, 9), intero(casuale, 10, 20)];
    const [c, d] = [conSegno(casuale, 1, 9), intero(casuale, 2, 12)];
    const k = intero(casuale, 2, 5);
    const [primo, secondo] = [Math.abs(a - b), Math.abs(c - d)];
    const e = `${k}\\left|${a} - ${b}\\right| - \\left|${c} - ${d}\\right|`;
    const valore = k * primo - secondo;
    return {
      testo: t('calcola', { e }),
      risposta: risultato(valore),
      soluzione: t('espressione.sol', {
        p1: `\\left|${a} - ${b}\\right| = \\left|${a - b}\\right| = ${primo}`,
        p2: `\\left|${c} - ${d}\\right| = \\left|${c - d}\\right| = ${secondo}`,
        passaggi: `${k} \\cdot ${primo} - ${secondo} = ${k * primo} - ${secondo} = ${valore}`,
      }),
    };
  }),
  generatore('N14-distanza', 1570, (casuale) => {
    const a = razionale(conSegno(casuale, 1, 15), intero(casuale, 2, 5));
    let b = razionale(conSegno(casuale, 1, 15), intero(casuale, 2, 5));
    if (uguali(a, b)) b = opposto(b);
    const d = somma(a, opposto(b));
    const valore = d.n < 0n ? opposto(d) : d;
    const lb = frazioneLatex(b);
    return {
      testo: t('distanza', { a: frazioneLatex(a), b: lb }),
      risposta: ridotta(valore),
      soluzione: t('distanza.sol', {
        a: frazioneLatex(a), pb: b.n < 0n ? `\\left(${lb}\\right)` : lb, d: frazioneLatex(d), valore: frazioneLatex(valore),
      }),
    };
  }),
  generatore('N14-equazione', 1640, (casuale) => {
    const [a, c] = [conSegno(casuale, 1, 12), intero(casuale, 1, 12)];
    const dentro = lineare(1, -a);
    return {
      testo: t('equazione', { e: `\\left|${dentro}\\right| = ${c}` }),
      risposta: { modo: 'insieme', valori: [String(a + c), String(a - c)], incognita: 'x' },
      soluzione: t('equazione.sol', { c, dentro, x1: a + c, x2: a - c }),
    };
  }),
  // Indovinando si vince una volta su tre: non adatta alla serie.
  generatore(
    'N14-maggiore',
    1680,
    (casuale) => {
      const candidati = [2, 3, 5, 6, 7].flatMap((r) => daA(2, 6).map((k) => ({ testo: `${k}\\sqrt{${r}}`, q: k * k * r, k, r })));
      const primo = scegli(casuale, candidati.filter(({ q }) => q >= 20 && q <= 120));
      const vicini = mescola(casuale, candidati.filter(({ q }) => q !== primo.q && Math.abs(q - primo.q) <= 0.4 * primo.q));
      const secondo = vicini[0]!;
      const terzo = Math.round(Math.sqrt(primo.q));
      const quadrato = (n: { testo: string; q: number; k: number; r: number }) => `(${n.testo})^2 = ${n.k * n.k} \\cdot ${n.r} = ${n.q}`;
      const tre = mescola(casuale, [
        { n: primo.testo, q: primo.q, conto: quadrato(primo) },
        { n: secondo.testo, q: secondo.q, conto: quadrato(secondo) },
        { n: String(terzo), q: terzo * terzo, conto: `${terzo}^2 = ${terzo * terzo}` },
      ]);
      const massimo = tre.reduce((x, y) => (x.q >= y.q ? x : y));
      const [u, v, w] = tre as [(typeof tre)[0], (typeof tre)[0], (typeof tre)[0]];
      return {
        testo: t('maggiore', { n1: u.n, n2: v.n, n3: w.n }),
        risposta: { modo: 'equivalente', valore: massimo.n },
        soluzione: t('maggiore.sol', { q1: u.conto, q2: v.conto, q3: w.conto, valore: massimo.n }),
      };
    },
    false,
  ),
  generatore('N14-lineare', 1740, (casuale) => {
    const a = intero(casuale, 2, 5);
    const [b, c] = [conSegno(casuale, 1, 9), intero(casuale, 1, 12)];
    const [x1, x2] = [razionale(c - b, a), razionale(-c - b, a)].map(frazioneLatex) as [string, string];
    const dentro = poli([a, 'x'], [b, '']);
    return {
      testo: t('equazione', { e: `\\left|${dentro}\\right| = ${c}` }),
      risposta: { modo: 'insieme', valori: [x1, x2], incognita: 'x' },
      soluzione: t('equazione.sol', { c, dentro, x1, x2 }),
    };
  }),
  generatore('N14-due-moduli', 1840, (casuale) => {
    // |ax + b| = |cx + d|
    const [c, salto] = [intero(casuale, 1, 4), intero(casuale, 1, 3)];
    const a = c + salto;
    const b = conSegno(casuale, 1, 9);
    const d = scegli(casuale, daA(-9, 9).filter((v) => v !== 0 && a * v !== b * c));
    const [x1, x2] = [razionale(d - b, a - c), razionale(-d - b, a + c)].map(frazioneLatex) as [string, string];
    const [primo, secondo] = [lineare(a, b), lineare(c, d)];
    return {
      testo: t('equazione', { e: `\\left|${primo}\\right| = \\left|${secondo}\\right|` }),
      risposta: { modo: 'insieme', valori: [x1, x2], incognita: 'x' },
      soluzione: t('dueModuli.sol', { primo, secondo, opposto: lineare(-c, -d), x1, x2 }),
    };
  }),
  generatore('N14-da-scartare', 1940, (casuale) => {
    // |x - a| = kx + c con k > 1: c'è sempre una sola soluzione, l'altra che si trova va scartata.
    const [a, k] = [conSegno(casuale, 1, 9), intero(casuale, 2, 4)];
    const x = scegli(casuale, daA(-8, 8).filter((v) => v !== a && Math.abs(v - a) !== k * v));
    const c = Math.abs(x - a) - k * x;
    const falsa = x > a ? razionale(a - c, k + 1) : razionale(-c - a, k - 1);
    const destra = lineare(k, c);
    const [dentro, opposto_] = [lineare(1, -a), lineare(-1, a)];
    const [buono, cattivo] = x > a ? [dentro, opposto_] : [opposto_, dentro];
    return {
      testo: t('equazione', { e: `\\left|${dentro}\\right| = ${destra}` }),
      risposta: { modo: 'insieme', valori: [String(x)], incognita: 'x' },
      soluzione: t('scartare.sol', {
        dentro, opposto: opposto_, destra, buono, cattivo, x, v: Math.abs(x - a),
        falsa: frazioneLatex(falsa),
        negativo: frazioneLatex(somma(razionale(Number(falsa.n) * k, Number(falsa.d)), razionale(c))),
      }),
    };
  }),
];
