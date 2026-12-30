import { scritta, segmento, verso, type Elemento, type Punto } from './figure';

/*
 * Grafici e tabelle, costruiti con gli stessi elementi dei disegni di geometria.
 * Vanno passati a figuraLarga(), con una descrizione che contiene tutti i dati.
 */

const LARGHEZZA = 1.35;
const tenue = (...punti: Punto[]): Elemento => ({ tipo: 'linea', punti, tenue: true });
const conVirgola = (valore: number) => String(Math.round(valore * 1000) / 1000).replace('.', ',').replace('-', '−');

/** Tacche da 0 a massimo. */
const tacche = (massimo: number, passo: number) =>
  Array.from({ length: Math.round(massimo / passo) + 1 }, (_, i) => i * passo);

/** Asse verticale, con le linee orizzontali che aiutano a leggere i valori. Di solito parte da 0. */
function scalaVerticale(massimo: number, passo: number, da = 0): Elemento[] {
  const alto = massimo - da;
  return [
    ...tacche(alto, passo).flatMap((v): Elemento[] => [
      tenue([0, v / alto], [LARGHEZZA, v / alto]),
      scritta(conVirgola(da + v), [0, v / alto], [-0.6, 0]),
    ]),
    segmento([0, 0], [0, 1.05]),
    segmento([0, 0], [LARGHEZZA, 0]),
  ];
}

/**
 * Grafico a barre. L'asse verticale arriva al primo multiplo del passo che contiene tutti i valori.
 * Con da diverso da 0 l'asse è tagliato: serve per mostrare i grafici ingannevoli.
 */
export function barre(nomi: string[], valori: number[], passo: number, da = 0): Elemento[] {
  const massimo = Math.ceil(Math.max(...valori) / passo) * passo;
  const largo = LARGHEZZA / nomi.length;
  return [
    ...scalaVerticale(massimo, passo, da),
    ...valori.flatMap((v, i): Elemento[] => {
      const [sinistra, destra] = [(i + 0.2) * largo, (i + 0.8) * largo];
      const cima = (v - da) / (massimo - da);
      return [
        { tipo: 'poligono', punti: [[sinistra, 0], [destra, 0], [destra, cima], [sinistra, cima]], pieno: true },
        scritta(nomi[i]!, [(sinistra + destra) / 2, 0], [0, -0.9]),
      ];
    }),
  ];
}

/** Istogramma: le barre si toccano e in basso ci sono gli estremi delle classi. */
export function istogramma(estremi: number[], valori: number[], passo: number): Elemento[] {
  const massimo = Math.ceil(Math.max(...valori) / passo) * passo;
  const [primo, ultimo] = [estremi[0]!, estremi.at(-1)!];
  const x = (v: number) => ((v - primo) / (ultimo - primo)) * LARGHEZZA;
  return [
    ...scalaVerticale(massimo, passo),
    ...valori.map((v, i): Elemento => {
      const [da, a] = [x(estremi[i]!), x(estremi[i + 1]!)];
      return { tipo: 'poligono', punti: [[da, 0], [a, 0], [a, v / massimo], [da, v / massimo]], pieno: true };
    }),
    ...estremi.map((v) => scritta(conVirgola(v), [x(v), 0], [0, -0.9])),
  ];
}

/** Grafico a linee: un valore per ogni nome, uniti da segmenti. */
export function linee(nomi: string[], valori: number[], passo: number): Elemento[] {
  const massimo = Math.ceil(Math.max(...valori) / passo) * passo;
  const punti = valori.map((v, i): Punto => [((i + 0.5) / nomi.length) * LARGHEZZA, v / massimo]);
  return [
    ...scalaVerticale(massimo, passo),
    { tipo: 'linea', punti },
    ...punti.flatMap((punto, i): Elemento[] => [{ tipo: 'punto', in: punto }, scritta(nomi[i]!, [punto[0], 0], [0, -0.9])]),
  ];
}

export type Asse = { nome: string; massimo: number; passo: number };

/** Due assi che partono da 0, ognuno con la sua scala, e dentro linee spezzate o punti sparsi. */
export function assi(x: Asse, y: Asse, disegno: { spezzate?: Punto[][]; punti?: Punto[]; nomi?: string[] }): Elemento[] {
  const dentro = ([a, b]: Punto): Punto => [(a / x.massimo) * LARGHEZZA, b / y.massimo];
  const { spezzate = [], punti = [], nomi = [] } = disegno;
  return [
    ...tacche(x.massimo, x.passo).slice(1).flatMap((v): Elemento[] => [
      tenue(dentro([v, 0]), dentro([v, y.massimo])),
      scritta(conVirgola(v), dentro([v, 0]), [0, -0.9]),
    ]),
    ...scalaVerticale(y.massimo, y.passo),
    scritta(x.nome, [LARGHEZZA, 0], [-0.2, -2.1]),
    // Una scritta vuota più in basso: tiene lo spazio per il nome dell'asse.
    scritta('', [LARGHEZZA, -0.1]),
    scritta(y.nome, [0, 1], [0.4, 1.3]),
    ...spezzate.map((linea): Elemento => ({ tipo: 'linea', punti: linea.map(dentro) })),
    ...spezzate.flatMap((linea, i) => (nomi[i] ? [scritta(nomi[i], dentro(linea.at(-1)!), [0.7, 0.3])] : [])),
    ...punti.map((punto): Elemento => ({ tipo: 'punto', in: dentro(punto) })),
  ];
}

/** Grafico a torta. Le parti sono in proporzione ai valori e partono dall'alto, in senso orario. */
export function torta(valori: number[], nomi: string[]): Elemento[] {
  const totale = valori.reduce((a, b) => a + b, 0);
  let prima = 0;
  const spicchi = valori.map((valore) => {
    const [da, a] = [prima / totale, (prima + valore) / totale];
    prima += valore;
    return { da: 90 - 360 * da, meta: 90 - 180 * (da + a) };
  });
  return [
    // Due scritte vuote ai lati: tengono lo spazio per i nomi delle fette.
    scritta('', [-1.7, 0]),
    scritta('', [1.7, 0]),
    { tipo: 'ellisse', centro: [0, 0], rx: 1, ry: 1, pieno: true },
    ...spicchi.map(({ da }) => segmento([0, 0], verso([0, 0], da, 1))),
    ...spicchi.map(({ meta }, i) => {
      const [dx, dy] = verso([0, 0], meta, 1);
      return scritta(nomi[i]!, verso([0, 0], meta, 1), [dx, dy]);
    }),
  ];
}

/** Una riga di dischetti per ogni nome. Un valore che finisce con mezzo aggiunge un mezzo dischetto. */
export function simboli(nomi: string[], quanti: number[]): Elemento[] {
  const alto = nomi.length - 1;
  return nomi.flatMap((nome, riga): Elemento[] => {
    const y = alto - riga;
    const n = quanti[riga]!;
    const mezzo: Elemento[] =
      n % 1 === 0
        ? []
        : [{ tipo: 'poligono', punti: Array.from({ length: 13 }, (_, i) => verso([Math.floor(n) + 1, y], 90 + i * 15, 0.36)), pieno: true }];
    return [
      scritta(nome, [0.4, y], [-0.6, 0]),
      ...Array.from({ length: Math.floor(n) }, (_, i): Elemento => ({ tipo: 'ellisse', centro: [i + 1, y], rx: 0.36, ry: 0.36, pieno: true })),
      ...mezzo,
      // Una riga vuota deve avere comunque il suo spazio.
      tenue([-2.2, y - 0.5], [8, y - 0.5]),
    ];
  });
}

/** Tabella: la prima riga e la prima colonna sono intestazioni. */
export function tabella(righe: string[][]): Elemento[] {
  const colonne = righe[0]!.length;
  const alto = righe.length;
  // La prima colonna contiene i nomi: è più larga.
  const x = (c: number) => (c === 0 ? 0 : c + 0.4);
  const riga = 0.42;
  return [
    { tipo: 'poligono', punti: [[0, 0], [x(colonne), 0], [x(colonne), alto * riga], [0, alto * riga]] },
    ...Array.from({ length: alto - 1 }, (_, i) => tenue([0, (i + 1) * riga], [x(colonne), (i + 1) * riga])),
    ...Array.from({ length: colonne - 1 }, (_, c) => tenue([x(c + 1), 0], [x(c + 1), alto * riga])),
    segmento([0, (alto - 1) * riga], [x(colonne), (alto - 1) * riga]),
    ...righe.flatMap((celle, r) =>
      celle.map((testo, c) => scritta(testo, [(x(c) + x(c + 1)) / 2, (alto - r - 0.5) * riga])),
    ),
  ];
}

/** Due insiemi che si intersecano dentro un rettangolo. testi: solo il primo, tutti e due, solo il secondo, nessuno. */
export function insiemi(nomi: [string, string], [a, entrambi, b, fuori]: [string, string, string, string]): Elemento[] {
  return [
    { tipo: 'poligono', punti: [[-2, -1.35], [2, -1.35], [2, 1.5], [-2, 1.5]] },
    { tipo: 'ellisse', centro: [-0.55, 0], rx: 1, ry: 1, pieno: true },
    { tipo: 'ellisse', centro: [0.55, 0], rx: 1, ry: 1, pieno: true },
    scritta(nomi[0], [-0.9, 1.2]),
    scritta(nomi[1], [0.9, 1.2]),
    scritta(a, [-1, 0]),
    scritta(entrambi, [0, 0]),
    scritta(b, [1, 0]),
    scritta(fuori, [1.7, -1.1]),
  ];
}

/** Diagramma a scatola sopra una linea dei numeri. valori: minimo, primo quartile, mediana, terzo quartile, massimo. */
export function scatole(gruppi: { nome: string; valori: [number, number, number, number, number] }[], da: number, a: number, passo: number): Elemento[] {
  const x = (v: number) => ((v - da) / (a - da)) * 2;
  return [
    segmento([0, 0], [2, 0]),
    ...tacche(a - da, passo).flatMap((v): Elemento[] => [
      tenue([x(da + v), 0], [x(da + v), gruppi.length * 0.45 + 0.05]),
      scritta(conVirgola(da + v), [x(da + v), 0], [0, -0.9]),
    ]),
    ...gruppi.flatMap(({ nome, valori }, i): Elemento[] => {
      const y = (gruppi.length - i - 0.5) * 0.45 + 0.05;
      const [min, q1, mediana, q3, max] = valori.map(x) as [number, number, number, number, number];
      return [
        { tipo: 'poligono', punti: [[q1, y - 0.12], [q3, y - 0.12], [q3, y + 0.12], [q1, y + 0.12]], pieno: true },
        segmento([mediana, y - 0.12], [mediana, y + 0.12]),
        segmento([min, y], [q1, y]),
        segmento([q3, y], [max, y]),
        segmento([min, y - 0.06], [min, y + 0.06]),
        segmento([max, y - 0.06], [max, y + 0.06]),
        ...(nome ? [scritta(nome, [min, y], [-0.6, 0])] : []),
      ];
    }),
  ];
}

export type Ramo = { nome: string; testo: string; rami?: Ramo[] };

/** Diagramma ad albero, da sinistra a destra. testo è la scritta sul ramo, nome quella alla fine. */
export function albero(rami: Ramo[]): Elemento[] {
  const foglie = (lista: Ramo[]): number => lista.reduce((n, { rami: figli }) => n + (figli ? foglie(figli) : 1), 0);
  const disegna = (lista: Ramo[], partenza: Punto, alto: number, livello: number): Elemento[] => {
    let y = alto;
    return lista.flatMap((ramo): Elemento[] => {
      const spazio = ramo.rami ? foglie(ramo.rami) : 1;
      const fine: Punto = [1.1 + livello * 2, y - spazio / 2];
      y -= spazio;
      const inizio: Punto = livello === 0 ? partenza : [partenza[0] + 0.8, partenza[1]];
      const sale = fine[1] >= partenza[1];
      return [
        segmento(inizio, [fine[0] - 0.12, fine[1]]),
        scritta(ramo.nome, fine, [0.4, 0]),
        // Una scritta vuota più a destra: tiene lo spazio per il nome.
        scritta('', [fine[0] + 0.45, fine[1]]),
        scritta(ramo.testo, [(inizio[0] + fine[0]) / 2, (inizio[1] + fine[1]) / 2], [0, sale ? 0.9 : -0.9]),
        ...(ramo.rami ? disegna(ramo.rami, fine, fine[1] + spazio / 2, livello + 1) : []),
      ];
    });
  };
  const n = foglie(rami);
  return disegna(rami, [0, n / 2], n, 0);
}

/**
 * Grafico di una funzione su piano(minimo, massimo), tra le ascisse da e a.
 * Si interrompe dove esce dal piano o dove la funzione non è definita.
 */
export function curva(f: (x: number) => number, minimo: number, massimo: number, da = minimo, a = massimo): Elemento[] {
  const PASSI_PER_UNITA = 40;
  const tratti: Punto[][] = [[]];
  for (let i = Math.round(da * PASSI_PER_UNITA); i <= Math.round(a * PASSI_PER_UNITA); i++) {
    const x = i / PASSI_PER_UNITA;
    const y = f(x);
    // Con NaN il confronto è falso: anche lì il tratto finisce.
    if (y >= minimo && y <= massimo) tratti.at(-1)!.push([x, y]);
    else if (tratti.at(-1)!.length > 0) tratti.push([]);
  }
  return tratti.filter((tratto) => tratto.length > 1).map((punti): Elemento => ({ tipo: 'linea', punti }));
}
