import katex from 'katex';
import { describe, expect, test } from 'vitest';
import argomenti from '../../content/topics.json';
import { divisioneMinimaDi, type Materia } from '../domain/progressi';
import { divisioneDaElo, indiceDivisione, inizioDivisione, rankDi } from '../domain/rank';
import { ingressoDi } from '../features/argomenti';
import { daA } from './aiuti';
import {
  assegnazioni,
  comeEspressione,
  controllaUguaglianze,
  formule,
  GRIGLIA,
  leggiFormula,
  punti,
  vera,
  esitiSuGriglia,
  type Assegnazione,
  type Punto,
} from './controllo';
import { creaEsercizio, GENERATORI } from './index';
import type { Esercizio } from './tipi';
import { verifica, type RispostaAttesa } from './verifica';

const VARIANTI = 1000;
/** Un generatore richiede 1-2 secondi, di più quando i file di test girano tutti insieme. */
const TEMPO_MASSIMO = 30_000;

/** Ogni argomento deve avere esercizi adatti a tutte le divisioni in cui può uscire. */
export function provaLivelli(id: string): void {
  test('esercizi per le divisioni in cui l’argomento può uscire', () => {
    const suoi = GENERATORI.filter(({ argomento }) => argomento === id);
    const argomento = argomenti.find((candidato) => candidato.id === id)!;
    const ingresso = ingressoDi(argomento);
    // Dove inizia una materia non ci sono argomenti precedenti: servono anche esercizi un po' più facili.
    const inizio = divisioneMinimaDi(argomento.materia as Materia);
    const minima = ingresso === inizio && rankDi(ingresso) !== 'bronze' ? ingresso - 1 : ingresso;
    const ultima = indiceDivisione(rankDi(ingresso), 'I');
    const perSerie = suoi.filter(({ adattoAllaSerie }) => adattoAllaSerie);
    const coperte = [...new Set(perSerie.map(({ elo }) => divisioneDaElo(elo)))].sort((a, b) => a - b);
    if (rankDi(ingresso) === 'bronze') {
      // In Bronze ogni divisione è una classe: l'argomento vive nella sua, con qualche esercizio più difficile.
      expect(perSerie.filter(({ elo }) => divisioneDaElo(elo) === ingresso).length).toBeGreaterThanOrEqual(3);
      expect(Math.max(...coperte)).toBeLessThanOrEqual(Math.min(ingresso + 1, ultima));
    } else expect(coperte).toEqual(daA(minima, ultima));
    if (ingresso === ultima) expect(perSerie.length).toBeGreaterThanOrEqual(3);
    for (const { elo } of suoi) expect([ingresso, elo >= inizioDivisione(minima)]).toEqual([ingresso, true]);
  });
}

/** Traduzioni dal testo: non hanno uguaglianze da ricalcolare e hanno una prova dedicata in algebraSilver.test.ts. */
const SENZA_CALCOLI = new Set(['A02-frase', 'A02-contesto']);

/** Prove comuni a tutti i generatori di un argomento. Le chiamano i file di test, uno per gruppo di argomenti. */
export function provaArgomento(id: string) {
  const generatori = GENERATORI.filter(({ argomento }) => argomento === id);

  describe(id, () => {
    provaLivelli(id);

    test.each(generatori.map((generatore) => [generatore.id, generatore] as const))('%s', (idGeneratore, generatore) => {
      const esercizi = Array.from({ length: VARIANTI }, (_, seme) => creaEsercizio(idGeneratore, seme));
      expect(creaEsercizio(idGeneratore, 42)).toEqual(esercizi[42]);
      expect(new Set(esercizi.map(({ testo }) => testo)).size).toBeGreaterThanOrEqual(30);
      let verificate = 0;
      for (const esercizio of esercizi) {
        const problemi = [
          ...scrittura(esercizio),
          ...disegno(esercizio),
          ...accettazione(esercizio),
          ...consegna(esercizio),
          ...passaggi(esercizio),
        ];
        const { id: variante, testo, soluzione } = esercizio;
        if (problemi.length > 0) throw new Error([variante, testo, soluzione, ...problemi].join('\n'));
        verificate += controllaUguaglianze(esercizio.soluzione, soluzioni(esercizio)).verificate;
        verificate += disequazioni(esercizio.soluzione).length;
      }
      // Le formule che il lettore non capisce si saltano: qui si controlla che non siano tutte.
      if (generatore.adattoAllaSerie && !SENZA_CALCOLI.has(idGeneratore)) expect(verificate).toBeGreaterThanOrEqual(VARIANTI);
      if (generatore.adattoAllaSerie) expect(esercizi.some(({ risposta }) => risposta.modo === 'scelta')).toBe(false);
    }, TEMPO_MASSIMO);
  });
}

/** Valori delle lettere che risolvono l'esercizio. */
function soluzioni({ risposta }: Esercizio): Assegnazione[] {
  const coppie: [string, string][] =
    risposta.modo === 'coppia'
      ? risposta.incognite.map((nome, i) => [nome, risposta.valori[i]!])
      : risposta.modo === 'insieme'
        ? risposta.valori.map((valore) => [risposta.incognita ?? 'x', valore])
        : 'valore' in risposta && risposta.incognita
          ? [[risposta.incognita, risposta.valore]]
          : [];
  return coppie.map(([nome, valore]) => [nome, leggiFormula(valore)!]);
}

function scrittura({ testo, soluzione }: Esercizio): string[] {
  const problemi: string[] = [];
  const tutto = `${testo}\n\n${soluzione}`;
  if (/\{\{|NaN|undefined|Infinity|e[+-]\d/.test(tutto)) problemi.push('segnaposto o numero non valido');
  for (const formula of formule(tutto)) {
    if (/\+ ?-|- ?-|\+ ?\+|(?<![\d,}.])[01][a-z]|(?<![\d,}.^])1(\\left)?(\(|\\sqrt)/.test(formula)) problemi.push(`scritta male: ${formula}`);
    try {
      katex.renderToString(formula, { throwOnError: true, strict: 'error' });
    } catch (errore) {
      problemi.push(String(errore));
    }
  }
  if ((tutto.match(/\$/g) ?? []).length % 2 === 1) problemi.push('un $ non è chiuso');
  return problemi;
}

/** Il disegno sta nel riquadro e si può capire anche senza vederlo. */
function disegno({ figura }: Esercizio): string[] {
  if (!figura) return [];
  const { larghezza, altezza, descrizione, elementi } = figura;
  const problemi: string[] = [];
  if (descrizione.length < 10 || /[$\\{}]|undefined|NaN/.test(descrizione)) problemi.push(`descrizione: ${descrizione}`);
  for (const elemento of elementi) {
    const punti = 'punti' in elemento ? elemento.punti : [elemento.tipo === 'ellisse' ? elemento.centro : elemento.in];
    const dentro = punti.every(([x, y]) => x >= 0 && x <= larghezza && y >= 0 && y <= altezza);
    if (!dentro) problemi.push(`fuori dal disegno: ${JSON.stringify(elemento)}`);
    if (elemento.tipo === 'testo' && /[$\\{}]|undefined|NaN/.test(elemento.testo)) problemi.push(`scritta: ${elemento.testo}`);
  }
  return problemi;
}

/** La risposta giusta è accettata, una sbagliata no. */
function accettazione({ risposta }: Esercizio): string[] {
  const [giusta, sbagliata] = ((): [string, string] => {
    switch (risposta.modo) {
      case 'scelta':
        return [String(risposta.corretta), String((risposta.corretta + 1) % risposta.opzioni.length)];
      case 'insieme':
        return [risposta.valori.join(';'), risposta.valori.length > 1 ? risposta.valori[0]! : `${risposta.valori[0]}+1`];
      case 'coppia':
        return [risposta.valori.join(';'), `${risposta.valori[0]}+1;${risposta.valori[1]}`];
      case 'disequazione':
        return [risposta.soluzione, `${risposta.incognita}>12345`];
      case 'approssimata':
        return [risposta.valore, `${risposta.valore}+1`];
      default:
        return [risposta.valore, `${risposta.valore}+1`];
    }
  })();
  const problemi: string[] = [];
  if (verifica(risposta, giusta).esito !== 'corretta') problemi.push(`non accettata: ${giusta}`);
  if (verifica(risposta, sbagliata).esito !== 'errata') problemi.push(`non rifiutata: ${sbagliata}`);
  return problemi;
}

const disequazioni = (testo: string) => formule(testo).filter((formula) => /[<>]|\\[lg]e(?![a-z])/.test(formula));

/** Una disequazione mostrata deve avere le stesse soluzioni della risposta: si provano molti valori. */
function confrontaDisequazioni(mostrata: string, risposta: RispostaAttesa & { modo: 'disequazione' }): string[] {
  const [data, attesa] = [mostrata, risposta.soluzione].map((latex) => esitiSuGriglia(latex, risposta.incognita));
  if (!data || !attesa) return [`disequazione illeggibile: ${mostrata}`];
  const diversi = GRIGLIA.filter((_, i) => data[i] !== attesa[i]);
  return diversi.slice(0, 3).map((x) => `${mostrata}: soluzione diversa per ${x.n}/${x.d}`);
}

/** Per convenzione $$...$$ nel testo contiene ciò che si deve calcolare o risolvere: qui lo si ricalcola. */
function consegna(esercizio: Esercizio): string[] {
  const { testo, risposta } = esercizio;
  const centrale = /\$\$(.+?)\$\$/.exec(testo)?.[1];
  if (!centrale || risposta.modo === 'scelta') return [];

  if (risposta.modo === 'disequazione') return confrontaDisequazioni(centrale, risposta);

  const righe = centrale.replace(/\\begin\{cases\}|\\end\{cases\}/g, '').split('\\\\');
  if (centrale.includes('=')) {
    const trovate = punti(soluzioni(esercizio));
    const equazioni = righe.map((riga) => riga.split('=').map((lato) => leggiFormula(lato)));
    if (equazioni.flat().includes(null) || equazioni.some(({ length }) => length !== 2)) return ['equazione illeggibile'];
    const soddisfatta = (punto: Punto) => equazioni.every(([a, b]) => vera(a!, b!, punto));
    const problemi: string[] = [];
    if (!trovate.every(soddisfatta)) problemi.push('la soluzione non soddisfa l’equazione');
    // Nessun'altra soluzione intera o mezza: con due lettere basta spostare la prima.
    if (trovate[0]?.size === 1) {
      const nome = [...trovate[0].keys()][0]!;
      const note = trovate.map((punto) => punto.get(nome)!);
      for (const x of GRIGLIA.filter(({ d }) => d <= 2n)) {
        const candidata = comeEspressione(x);
        if (note.some((nota) => vera(nota, candidata, new Map()))) continue;
        if (soddisfatta(new Map([[nome, candidata]]))) problemi.push(`manca la soluzione ${x.n}/${x.d}`);
      }
    }
    return problemi;
  }

  if (!('valore' in risposta)) return ['consegna non controllabile'];
  const [data, attesa] = [leggiFormula(centrale), leggiFormula(risposta.valore)];
  if (!data || !attesa) return ['espressione illeggibile'];
  const valori = punti(assegnazioni(testo));
  if (valori[0]!.size > 0) return vera(data, attesa, valori[0]!) ? [] : ['il valore non corrisponde'];
  if (risposta.modo === 'approssimata') {
    return verifica(risposta, risposta.valore).esito === 'corretta' ? [] : ['approssimazione sbagliata'];
  }
  return controllaUguaglianze(`$${centrale} = ${risposta.valore}$`).false.map((riga) => `falsa: ${riga}`);
}

/** Ogni uguaglianza della soluzione è vera e l'ultima arriva alla risposta. */
function passaggi(esercizio: Esercizio): string[] {
  const { testo, soluzione, risposta } = esercizio;
  const valori = [...soluzioni(esercizio), ...assegnazioni(testo)];
  const problemi = controllaUguaglianze(soluzione, valori).false.map((riga) => `passaggio falso: ${riga}`);
  if (risposta.modo === 'disequazione') {
    for (const passaggio of disequazioni(soluzione)) problemi.push(...confrontaDisequazioni(passaggio, risposta));
  }
  if (risposta.modo === 'forma' || risposta.modo === 'equivalente') {
    const ultimo = formule(soluzione).at(-1)?.split('=').at(-1);
    const letto = ultimo && leggiFormula(ultimo);
    if (!letto) problemi.push('manca il risultato alla fine della soluzione');
    else if (controllaUguaglianze(`$${ultimo} = ${risposta.valore}$`).false.length > 0) {
      problemi.push(`la soluzione finisce con ${ultimo} e non con ${risposta.valore}`);
    }
  }
  return problemi;
}
