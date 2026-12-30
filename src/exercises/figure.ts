/*
 * Disegni di geometria descritti come dati: qui si decide che cosa c'è, src/ui/Disegno.tsx lo mostra.
 * Le coordinate sono quelle della matematica (y verso l'alto) e l'unità è libera: figura() adatta tutto al riquadro.
 */

export type Punto = readonly [x: number, y: number];

export type Elemento =
  | { tipo: 'poligono'; punti: Punto[]; pieno?: boolean }
  /** Più punti uniti in fila, senza chiudere. */
  | { tipo: 'linea'; punti: Punto[]; tratteggio?: boolean; tenue?: boolean }
  /** Con rx uguale a ry è un cerchio. */
  | { tipo: 'ellisse'; centro: Punto; rx: number; ry: number; pieno?: boolean; tratteggio?: boolean }
  | { tipo: 'punto'; in: Punto }
  /** verso: da che parte sta la scritta rispetto al punto, per esempio [0, 1] sopra. Senza verso è centrata. */
  | { tipo: 'testo'; in: Punto; testo: string; verso?: Punto };

/** Coordinate finali, in pixel e con y verso il basso. */
export type Figura = {
  larghezza: number;
  altezza: number;
  /** Letta dagli screen reader: deve contenere tutti i dati che si vedono. */
  descrizione: string;
  elementi: Elemento[];
};

const LATO_MASSIMO = 200;
const MARGINE_X = 56;
const MARGINE_Y = 30;
const DISTANZA_TESTO = 14;

const estremi = (e: Elemento): Punto[] => {
  if ('punti' in e) return e.punti;
  if (e.tipo === 'ellisse') return [[e.centro[0] - e.rx, e.centro[1] - e.ry], [e.centro[0] + e.rx, e.centro[1] + e.ry]];
  return [e.in];
};

/** Ingrandisce o riduce il disegno perché stia nel riquadro, senza deformarlo. */
export const figura = (descrizione: string, ...gruppi: (Elemento | Elemento[])[]): Figura => adatta(descrizione, gruppi.flat(), LATO_MASSIMO, MARGINE_X);

/** Come figura(), ma con più spazio in larghezza: per tabelle e grafici, che hanno molte scritte. */
export const figuraLarga = (descrizione: string, ...gruppi: (Elemento | Elemento[])[]): Figura => adatta(descrizione, gruppi.flat(), 270, 34);

function adatta(descrizione: string, elementi: Elemento[], lato: number, margineX: number): Figura {
  const punti = elementi.flatMap(estremi);
  const [xs, ys] = [punti.map(([x]) => x), punti.map(([, y]) => y)];
  const [minX, maxX, minY, maxY] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const scala = lato / Math.max(maxX - minX, maxY - minY);
  const tondo = (valore: number) => Math.round(valore * 100) / 100;
  const sposta = ([x, y]: Punto): Punto => [tondo((x - minX) * scala + margineX), tondo((maxY - y) * scala + MARGINE_Y)];
  return {
    larghezza: tondo((maxX - minX) * scala + 2 * margineX),
    altezza: tondo((maxY - minY) * scala + 2 * MARGINE_Y),
    descrizione,
    elementi: elementi.map((e): Elemento => {
      if (e.tipo === 'poligono' || e.tipo === 'linea') return { ...e, punti: e.punti.map(sposta) };
      if (e.tipo === 'ellisse') return { ...e, centro: sposta(e.centro), rx: tondo(e.rx * scala), ry: tondo(e.ry * scala) };
      if (e.tipo === 'punto') return { ...e, in: sposta(e.in) };
      const [x, y] = sposta(e.in);
      const [dx, dy] = e.verso ?? [0, 0];
      return { ...e, in: [tondo(x + dx * DISTANZA_TESTO), tondo(y - dy * DISTANZA_TESTO)] };
    }),
  };
}

const RADIANTI = Math.PI / 180;
const meta = ([ax, ay]: Punto, [bx, by]: Punto): Punto => [(ax + bx) / 2, (ay + by) / 2];
const versore = ([x, y]: Punto): Punto => [x / Math.hypot(x, y), y / Math.hypot(x, y)];
const meno = ([ax, ay]: Punto, [bx, by]: Punto): Punto => [ax - bx, ay - by];

/** Punto a una certa distanza e direzione (gradi, in senso antiorario da destra). */
export const verso = ([x, y]: Punto, gradi: number, distanza: number): Punto => [
  x + Math.cos(gradi * RADIANTI) * distanza,
  y + Math.sin(gradi * RADIANTI) * distanza,
];

export const segmento = (a: Punto, b: Punto, tratteggio = false): Elemento => ({ tipo: 'linea', punti: [a, b], tratteggio });
export const scritta = (testo: string, punto: Punto, direzione?: Punto): Elemento => ({
  tipo: 'testo', in: punto, testo, ...(direzione && { verso: direzione }),
});
export const puntoCon = (nome: string, punto: Punto, direzione: Punto = [0.8, 0.8]): Elemento[] => [
  { tipo: 'punto', in: punto },
  scritta(nome, punto, direzione),
];

type Etichette = {
  /** Scritte fuori dai lati: la prima è sul lato tra il primo e il secondo vertice. Vuota per saltarne uno. */
  lati?: string[];
  vertici?: string[];
  /** Scritte dentro gli angoli, nell'ordine dei vertici. */
  angoli?: string[];
  /** Indici dei vertici in cui segnare l'angolo retto. */
  retti?: number[];
};

/** Poligono con i vertici in senso antiorario. */
export function poligono(punti: Punto[], { lati = [], vertici = [], angoli = [], retti = [] }: Etichette = {}): Elemento[] {
  const n = punti.length;
  const successivo = (i: number) => punti[(i + 1) % n]!;
  const precedente = (i: number) => punti[(i + n - 1) % n]!;
  const misura = Math.max(...punti.map((p) => Math.hypot(...meno(p, punti[0]!))));
  const interno = (i: number): Punto => {
    const [a, b] = [versore(meno(successivo(i), punti[i]!)), versore(meno(precedente(i), punti[i]!))];
    return versore([a[0] + b[0], a[1] + b[1]]);
  };
  return [
    { tipo: 'poligono', punti, pieno: true },
    ...lati.flatMap((testo, i): Elemento[] => {
      if (!testo) return [];
      const [dx, dy] = versore(meno(successivo(i), punti[i]!));
      return [scritta(testo, meta(punti[i]!, successivo(i)), [dy, -dx])];
    }),
    ...vertici.map((testo, i) => scritta(testo, punti[i]!, [-interno(i)[0], -interno(i)[1]])),
    ...angoli.flatMap((testo, i): Elemento[] => {
      if (!testo) return [];
      const [dx, dy] = interno(i);
      return [scritta(testo, punti[i]!, [dx * 2.2, dy * 2.2])];
    }),
    ...retti.map((i): Elemento => angoloRetto(punti[i]!, successivo(i), precedente(i), misura * 0.07)),
  ];
}

/** Il quadratino dell'angolo retto in un vertice, tra le direzioni di altri due punti. */
export function angoloRetto(vertice: Punto, a: Punto, b: Punto, lato: number): Elemento {
  const [u, v] = [versore(meno(a, vertice)), versore(meno(b, vertice))];
  const somma = (...versori: Punto[]): Punto => [
    vertice[0] + versori.reduce((s, [x]) => s + x * lato, 0),
    vertice[1] + versori.reduce((s, [, y]) => s + y * lato, 0),
  ];
  return { tipo: 'linea', punti: [somma(u), somma(u, v), somma(v)] };
}

/** Rapporto tra due misure, limitato perché un rettangolo 40 x 2 resti leggibile. */
const proporzione = (a: number, b: number) => Math.min(2.2, Math.max(0.45, a / b));

export function rettangolo(base: number, altezza: number, testi: Etichette = {}): Elemento[] {
  const b = proporzione(base, altezza);
  return poligono([[0, 0], [b, 0], [b, 1], [0, 1]], testi);
}

/** Triangolo dati i due angoli alla base, in gradi. */
export function triangolo(angoloA: number, angoloB: number, testi: Etichette = {}): Elemento[] {
  const [ta, tb] = [Math.tan(angoloA * RADIANTI), Math.tan(angoloB * RADIANTI)];
  // Con un angolo di 90° la tangente non serve: il terzo vertice è sopra quello.
  const x = angoloA === 90 ? 0 : angoloB === 90 ? 1 : tb / (ta + tb);
  const y = angoloA === 90 ? tb : x * ta;
  return poligono([[0, 0], [1, 0], [x, y]], testi);
}

/** Triangolo rettangolo con l'angolo retto in basso a sinistra: lati = base, ipotenusa, altezza. */
export function triangoloRettangolo(base: number, altezza: number, testi: Etichette = {}): Elemento[] {
  return poligono([[0, 0], [proporzione(base, altezza), 0], [0, 1]], { retti: [0], ...testi });
}

/** Parallelogramma; con altezza si disegna anche l'altezza, tratteggiata. */
export function parallelogramma(testi: Etichette = {}, altezza?: string): Elemento[] {
  const punti: Punto[] = [[0, 0], [1.6, 0], [2.1, 1], [0.5, 1]];
  if (altezza === undefined) return poligono(punti, testi);
  return [
    ...poligono(punti, testi),
    segmento([0.5, 0], [0.5, 1], true),
    angoloRetto([0.5, 0], [1, 0], [0.5, 1], 0.12),
    scritta(altezza, [0.5, 0.5], [1.7, 0]),
  ];
}

/** Trapezio isoscele: lati = base maggiore, lato obliquo, base minore, lato obliquo. */
export function trapezio(testi: Etichette = {}, altezza?: string): Elemento[] {
  const punti: Punto[] = [[0, 0], [2, 0], [1.5, 1], [0.5, 1]];
  if (altezza === undefined) return poligono(punti, testi);
  return [
    ...poligono(punti, testi),
    segmento([0.5, 0], [0.5, 1], true),
    angoloRetto([0.5, 0], [1, 0], [0.5, 1], 0.12),
    scritta(altezza, [0.5, 0.5], [1.7, 0]),
  ];
}

export function rombo(d1: string, d2: string): Elemento[] {
  return [
    ...poligono([[0, 0], [0.8, -0.55], [1.6, 0], [0.8, 0.55]]),
    segmento([0, 0], [1.6, 0], true),
    segmento([0.8, -0.55], [0.8, 0.55], true),
    scritta(d1, [0.4, 0], [0, 0.8]),
    scritta(d2, [0.8, -0.28], [1.7, 0]),
  ];
}

/** Poligono regolare. */
export function regolare(n: number, testi: Etichette = {}): Elemento[] {
  const inizio = -90 - 180 / n;
  return poligono(Array.from({ length: n }, (_, i) => verso([0, 0], inizio + (360 / n) * i, 1)), testi);
}

/** Cerchio di raggio 1 con centro nell'origine. */
export function cerchio(misura?: { raggio?: string; diametro?: string }): Elemento[] {
  return [
    { tipo: 'ellisse', centro: [0, 0], rx: 1, ry: 1, pieno: true },
    { tipo: 'punto', in: [0, 0] },
    ...(misura?.raggio ? [segmento([0, 0], [1, 0]), scritta(misura.raggio, [0.5, 0], [0, 0.8])] : []),
    ...(misura?.diametro ? [segmento([-1, 0], [1, 0]), scritta(misura.diametro, [0, 0], [0, 0.9])] : []),
  ];
}

/** Archetto che segna un angolo, tra due direzioni in gradi. */
export function arco(vertice: Punto, da: number, a: number, raggio: number): Elemento {
  const passi = Math.max(4, Math.ceil(Math.abs(a - da) / 8));
  return { tipo: 'linea', punti: Array.from({ length: passi + 1 }, (_, i) => verso(vertice, da + ((a - da) * i) / passi, raggio)) };
}

/** Un angolo con la sua scritta; retto mostra il quadratino. */
export function angolo(gradi: number, testo = ''): Elemento[] {
  const lato = verso([0, 0], gradi, 1);
  return [
    { tipo: 'linea', punti: [[1, 0], [0, 0], lato] },
    gradi === 90 ? angoloRetto([0, 0], [1, 0], lato, 0.15) : arco([0, 0], 0, gradi, 0.22),
    ...(testo ? [scritta(testo, verso([0, 0], gradi / 2, 0.36), gradi < 60 ? [1, 0.2] : undefined)] : []),
  ];
}

/** Angoli uno accanto all'altro con lo stesso vertice, a partire da destra. */
export function angoliVicini(gradi: number[], testi: string[]): Elemento[] {
  const limiti = gradi.reduce<number[]>((somme, g) => [...somme, somme.at(-1)! + g], [0]);
  return [
    ...limiti.map((g) => segmento([0, 0], verso([0, 0], g, 1))),
    ...gradi.flatMap((g, i): Elemento[] => {
      const medio = limiti[i]! + g / 2;
      return [arco([0, 0], limiti[i]!, limiti[i]! + g, 0.22 + 0.05 * (i % 2)), scritta(testi[i] ?? '', verso([0, 0], medio, 0.55))];
    }),
  ];
}

/** Due rette parallele tagliate da una trasversale. testi: angolo in basso a destra e in alto, come indicato. */
export function parallele(gradi: number, testi: { sotto: string; sopra: string }, posizione: 'corrispondenti' | 'alterni' | 'coniugati'): Elemento[] {
  const a: Punto = [0, 0];
  const b: Punto = [1 / Math.tan(gradi * RADIANTI), 1];
  const centro = b[0] / 2;
  const [medioSopra, daSopra, aSopra] =
    posizione === 'corrispondenti' ? [gradi / 2, 0, gradi] : posizione === 'alterni' ? [180 + gradi / 2, 180, 180 + gradi] : [270 + gradi / 2, 180 + gradi, 360];
  return [
    segmento([centro - 1.2, 0], [centro + 1.2, 0]),
    segmento([centro - 1.2, 1], [centro + 1.2, 1]),
    segmento(verso(a, gradi + 180, 0.45), verso(b, gradi, 0.45)),
    arco(a, 0, gradi, 0.2),
    scritta(testi.sotto, verso(a, gradi / 2, 0.42)),
    arco(b, daSopra, aSopra, 0.2),
    scritta(testi.sopra, verso(b, medioSopra, 0.42)),
    scritta('r', [centro + 1.2, 0], [1, 0]),
    scritta('s', [centro + 1.2, 1], [1, 0]),
  ];
}

/** Piano cartesiano con i quadretti, da minimo a massimo su tutti e due gli assi. */
export function piano(minimo: number, massimo: number): Elemento[] {
  const passo = massimo - minimo > 12 ? 2 : 1;
  const valori = Array.from({ length: Math.floor((massimo - minimo) / passo) + 1 }, (_, i) => minimo + i * passo);
  return [
    ...valori.flatMap((v): Elemento[] => [
      { tipo: 'linea', punti: [[v, minimo], [v, massimo]], tenue: true },
      { tipo: 'linea', punti: [[minimo, v], [massimo, v]], tenue: true },
    ]),
    segmento([minimo, 0], [massimo, 0]),
    segmento([0, minimo], [0, massimo]),
    scritta('x', [massimo, 0], [1, 0]),
    scritta('y', [0, massimo], [0, 0.9]),
    ...[passo, massimo - (massimo % passo)].filter((v, i, tutti) => tutti.indexOf(v) === i).flatMap((v) => [
      scritta(String(v), [v, 0], [0, -0.8]),
      scritta(String(v), [0, v], [-0.8, 0]),
    ]),
  ];
}

/** Quadretti di una griglia, alcuni colorati. Le celle partono da in basso a sinistra: [colonna, riga]. */
export function griglia(colonne: number, righe: number, colorate: Punto[]): Elemento[] {
  return [
    ...colorate.map(([x, y]): Elemento => ({ tipo: 'poligono', punti: [[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1]], pieno: true })),
    ...Array.from({ length: colonne + 1 }, (_, x): Elemento => ({ tipo: 'linea', punti: [[x, 0], [x, righe]], tenue: true })),
    ...Array.from({ length: righe + 1 }, (_, y): Elemento => ({ tipo: 'linea', punti: [[0, y], [colonne, y]], tenue: true })),
  ];
}

/** Scatola vista di lato. testi: larghezza, profondità, altezza. */
export function parallelepipedo(a: number, b: number, c: number, testi: string[] = []): Elemento[] {
  const massimo = Math.max(a, b, c);
  const [l, p, h] = [a, b, c].map((v) => Math.max(0.35, v / massimo)) as [number, number, number];
  const [dx, dy] = [p * 0.5, p * 0.35];
  return [
    { tipo: 'poligono', punti: [[0, 0], [l, 0], [l + dx, dy], [l + dx, h + dy], [dx, h + dy], [0, h]], pieno: true },
    { tipo: 'linea', punti: [[0, h], [l, h], [l, 0]] },
    segmento([l, h], [l + dx, h + dy]),
    { tipo: 'linea', punti: [[0, 0], [dx, dy], [l + dx, dy]], tratteggio: true },
    segmento([dx, dy], [dx, h + dy], true),
    ...(testi[0] ? [scritta(testi[0], [l / 2, 0], [0, -1])] : []),
    ...(testi[1] ? [scritta(testi[1], [l + dx / 2, dy / 2], [0.9, -0.6])] : []),
    ...(testi[2] ? [scritta(testi[2], [0, h / 2], [-1, 0])] : []),
  ];
}

export function cilindro(raggio: string, altezza: string): Elemento[] {
  return [
    { tipo: 'poligono', punti: [[-0.6, 0], [0.6, 0], [0.6, 1.2], [-0.6, 1.2]], pieno: true },
    { tipo: 'ellisse', centro: [0, 1.2], rx: 0.6, ry: 0.18, pieno: true },
    { tipo: 'ellisse', centro: [0, 0], rx: 0.6, ry: 0.18, pieno: true },
    segmento([0, 0], [0.6, 0], true),
    scritta(raggio, [0.3, 0], [0, 0.8]),
    scritta(altezza, [0.6, 0.6], [1, 0]),
  ];
}

export function cono(raggio: string, altezza: string, apotema = ''): Elemento[] {
  return [
    { tipo: 'poligono', punti: [[-0.7, 0], [0.7, 0], [0, 1.3]], pieno: true },
    { tipo: 'ellisse', centro: [0, 0], rx: 0.7, ry: 0.18, pieno: true },
    segmento([0, 0], [0, 1.3], true),
    segmento([0, 0], [0.7, 0], true),
    ...(raggio ? [scritta(raggio, [0.35, 0], [0, 0.8])] : []),
    ...(altezza ? [scritta(altezza, [0, 0.6], [-1, 0])] : []),
    ...(apotema ? [scritta(apotema, [0.35, 0.65], [1, 0.4])] : []),
  ];
}

/** Piramide a base quadrata. */
export function piramide(lato: string, altezza: string, apotema = ''): Elemento[] {
  const [a, b, c, d, vertice]: Punto[] = [[0, 0], [1.2, 0], [1.7, 0.45], [0.5, 0.45], [0.85, 1.6]] as Punto[] as [Punto, Punto, Punto, Punto, Punto];
  return [
    { tipo: 'poligono', punti: [a!, b!, c!, vertice!], pieno: true },
    segmento(b!, vertice!),
    { tipo: 'linea', punti: [a!, d!, c!], tratteggio: true },
    segmento(d!, vertice!, true),
    segmento([0.85, 0.225], vertice!, true),
    scritta(lato, [0.6, 0], [0, -1]),
    ...(altezza ? [scritta(altezza, [0.85, 0.7], [-0.8, 0])] : []),
    ...(apotema ? [segmento([1.45, 0.225], vertice!, true), scritta(apotema, [1.3, 0.7], [1.6, 0.3])] : []),
  ];
}

/** Sposta e, se serve, rimpicciolisce un gruppo di elementi, per metterne più di uno nella stessa figura. */
export function sposta(elementi: Elemento[], dx: number, dy: number, scala = 1): Elemento[] {
  const nuovo = ([x, y]: Punto): Punto => [x * scala + dx, y * scala + dy];
  return elementi.map((e): Elemento => {
    if (e.tipo === 'poligono' || e.tipo === 'linea') return { ...e, punti: e.punti.map(nuovo) };
    if (e.tipo === 'ellisse') return { ...e, centro: nuovo(e.centro), rx: e.rx * scala, ry: e.ry * scala };
    return { ...e, in: nuovo(e.in) };
  });
}

export function orologio(ore: number, minuti: number): Elemento[] {
  const gradi = (giro: number) => 90 - 360 * giro;
  return [
    { tipo: 'ellisse', centro: [0, 0], rx: 1, ry: 1, pieno: true },
    ...Array.from({ length: 12 }, (_, i) => scritta(String(i + 1), verso([0, 0], gradi((i + 1) / 12), 0.84))),
    segmento([0, 0], verso([0, 0], gradi((ore + minuti / 60) / 12), 0.42)),
    segmento([0, 0], verso([0, 0], gradi(minuti / 60), 0.68)),
    { tipo: 'punto', in: [0, 0] },
  ];
}

/** Righello da 0 alla misura indicata, con un oggetto appoggiato sopra tra due tacche. */
export function righello(lunghezza: number, da: number, a: number): Elemento[] {
  return [
    { tipo: 'poligono', punti: [[da, 1.2], [a, 1.2], [a, 2], [da, 2]], pieno: true },
    { tipo: 'poligono', punti: [[0, -2.4], [lunghezza, -2.4], [lunghezza, 1], [0, 1]] },
    ...Array.from({ length: lunghezza + 1 }, (_, i) => segmento([i, 1], [i, i % 5 === 0 ? -0.2 : 0.4])),
    ...Array.from({ length: Math.floor(lunghezza / 5) + 1 }, (_, i) => scritta(String(i * 5), [i * 5, -1.3])),
  ];
}

/** Percorso su una griglia, con le lettere di partenza e arrivo. */
export function percorso(punti: Punto[], colonne: number, righe: number): Elemento[] {
  return [
    ...griglia(colonne, righe, []),
    { tipo: 'linea', punti },
    ...puntoCon('A', punti[0]!, [-0.8, -0.8]),
    ...puntoCon('B', punti.at(-1)!, [0.8, 0.8]),
  ];
}

/** Coordinate scritte come testo, con il vero segno meno: (−3 ; 2). */
export const coordinate = (punto: Punto) => `(${punto.map((v) => String(v).replace('-', '−').replace('.', ',')).join(' ; ')})`;

/** Due rette che si incrociano. testi: i quattro angoli, a partire da quello a destra in senso antiorario. */
export function retteIncrociate(gradi: number, testi: string[]): Elemento[] {
  const limiti = [0, gradi, 180, 180 + gradi, 360];
  return [
    segmento([-1, 0], [1, 0]),
    segmento(verso([0, 0], gradi, 1), verso([0, 0], gradi + 180, 1)),
    ...testi.flatMap((testo, i): Elemento[] => {
      const [da, a] = [limiti[i]!, limiti[i + 1]!];
      return testo ? [arco([0, 0], da, a, 0.18), scritta(testo, verso([0, 0], (da + a) / 2, a - da < 60 ? 0.55 : 0.36))] : [];
    }),
  ];
}

/** Spicchio di cerchio con il centro in basso. */
export function settore(gradi: number, raggio: string): Elemento[] {
  const bordo = arco([0, 0], 0, gradi, 1);
  return [
    { tipo: 'poligono', punti: [[0, 0], ...('punti' in bordo ? bordo.punti : [])], pieno: true },
    gradi === 90 ? angoloRetto([0, 0], [1, 0], [0, 1], 0.12) : arco([0, 0], 0, gradi, 0.2),
    ...(gradi === 90 ? [] : [scritta(`${gradi}°`, verso([0, 0], gradi / 2, 0.42))]),
    scritta(raggio, [0.6, 0], [0, -1]),
  ];
}

export function sfera(raggio: string): Elemento[] {
  return [
    { tipo: 'ellisse', centro: [0, 0], rx: 1, ry: 1, pieno: true },
    { tipo: 'ellisse', centro: [0, 0], rx: 1, ry: 0.3, tratteggio: true },
    segmento([0, 0], [1, 0]),
    scritta(raggio, [0.5, 0], [0, 0.8]),
  ];
}

/** Prisma con base a triangolo rettangolo. testi: i due cateti e la lunghezza del prisma. */
export function prismaTriangolare([a, b, c]: [string, string, string]): Elemento[] {
  return [
    { tipo: 'poligono', punti: [[0, 0], [1, 0], [2, 0.6], [1, 1.4], [0, 0.8]], pieno: true },
    { tipo: 'linea', punti: [[0, 0.8], [1, 0], [2, 0.6]] },
    segmento([0, 0], [1, 0.6], true),
    { tipo: 'linea', punti: [[2, 0.6], [1, 0.6], [1, 1.4]], tratteggio: true },
    angoloRetto([0, 0], [1, 0], [0, 1], 0.12),
    scritta(a, [0.5, 0], [0, -1]),
    scritta(b, [0, 0.4], [-1, 0]),
    scritta(c, [1.5, 0.3], [0.9, -0.6]),
  ];
}

/** Due cerchi con lo stesso centro e i loro raggi in centimetri. */
export function corona(raggioMinore: number, raggioMaggiore: number): Elemento[] {
  return [
    ...cerchio(),
    { tipo: 'ellisse', centro: [0, 0], rx: 0.5, ry: 0.5 },
    segmento([0, 0], [1, 0]),
    segmento([0, 0], [0, -0.5]),
    scritta(`${raggioMaggiore} cm`, [0.76, 0], [0, 0.8]),
    scritta(`${raggioMinore} cm`, [0, -0.25], [0.6, 0]),
  ];
}
