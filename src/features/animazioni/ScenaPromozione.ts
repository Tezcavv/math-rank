import { luce, SCUDO, type Punto } from '../../ui/scudo';
import { css, lungo, mescolaRgb, type Aspetto, type Rgb } from './colori';
import { CREPE, MOMENTI as T, MOMENTI_RIDOTTI } from './momenti';

/*
 * Animazione di promozione su Canvas 2D: carica, 5 crepe, esplosione, ricomposizione, ali.
 * Riscrive prototipi/rankup.html con rank e simbolo come parametri. Coordinate: lo stemma è centrato
 * in (0, 0) e alto circa 220 unità; "scala" lo adatta allo schermo.
 */

export type Opzioni = {
  prima: Aspetto;
  dopo: Aspetto;
  simbolo: string;
  ridotti: boolean;
  /** Chiamata una volta quando il nuovo stemma è visibile. */
  onNuovoRank: () => void;
  /** Chiamata una volta alla fine della sequenza. Il nuovo stemma resta animato. */
  onFine: () => void;
};

type Disegno = CanvasRenderingContext2D;
type Immagini = { prima: HTMLCanvasElement; primaBianca: HTMLCanvasElement; dopo: HTMLCanvasElement; dopoBianca: HTMLCanvasElement };
type Frammento = { punti: Punto[]; cx: number; cy: number; angolo: number; velocita: number; rotazione: number; giro: number; ritardo: number };
type Particella = { x: number; y: number; vx: number; vy: number; colore: Rgb; vita: number; durata: number; spessore: number; gravita: number; attrito: number; attrazione: number; segno: string };

const GIRO = Math.PI * 2;
const LATO = 480;
/** Spazio in basso occupato da nome del rank e pulsanti. */
const ALTEZZA_TESTI = 250;
const SEGNI = [...'+−×÷=π√∞'];

const limita = (x: number) => Math.min(1, Math.max(0, x));
/** Avanzamento da 0 a 1 tra due istanti. */
const tra = (t: number, da: number, a: number) => limita((t - da) / (a - da));
const interpola = (a: number, b: number, k: number) => a + (b - a) * k;
const rallenta = (k: number) => 1 - (1 - k) ** 3;
const rimbalza = (k: number) => 1 + 2.4 * (k - 1) ** 3 + 1.4 * (k - 1) ** 2;
/** Qui la casualità è solo estetica, quindi si usa direttamente Math.random. */
const casuale = (min: number, max: number) => min + Math.random() * (max - min);

function poligono(g: Disegno, punti: readonly Punto[], colore?: string) {
  g.beginPath();
  punti.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
  if (!colore) return;
  g.fillStyle = g.strokeStyle = colore;
  g.fill();
  // Un bordo sottile copre le fessure tra poligoni vicini.
  g.lineWidth = 0.6;
  g.stroke();
}

function disegnaStemma(g: Disegno, aspetto: Aspetto, simbolo: string) {
  const metallo = (k: number) => css(lungo(aspetto.metallo, k));
  const lati = SCUDO.map((a, i) => [a, SCUDO[(i + 1) % SCUDO.length]!] as const);
  const anello = (fuori: number, dentro: number, tono: (l: number) => number) => {
    for (const [a, b] of lati) {
      const p = ([x, y]: Punto, scala: number): Punto => [x * scala, y * scala];
      poligono(g, [p(a, fuori), p(b, fuori), p(b, dentro), p(a, dentro)], metallo(tono(luce(a, b))));
    }
  };
  if (aspetto.corona) {
    for (const s of [-1, 1]) {
      poligono(g, [[s * 34, -84], [s * 60, -128], [s * 56, -80]], metallo(s < 0 ? 0.8 : 0.5));
      poligono(g, [[s * 56, -80], [s * 60, -128], [s * 76, -78]], metallo(s < 0 ? 0.45 : 0.2));
    }
    poligono(g, [[-20, -90], [0, -156], [0, -88]], metallo(0.9));
    poligono(g, [[0, -88], [0, -156], [20, -90]], metallo(0.42));
  }
  anello(1, 0.9, (l) => interpola(0.12, 0.95, l));
  anello(0.9, 0.8, (l) => interpola(0.05, 0.7, 1 - l));
  anello(0.8, 0.76, (l) => interpola(0.3, 1, l));
  lati.forEach(([a, b], i) => {
    const colore = css(lungo(aspetto.gemma, luce(a, b) * 0.62 + (i % 2) * 0.1));
    poligono(g, [[0, -6], [a[0] * 0.76, a[1] * 0.76], [b[0] * 0.76, b[1] * 0.76]], colore);
  });
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = '700 104px Georgia, "Times New Roman", serif';
  g.fillStyle = metallo(0);
  g.fillText(simbolo, 2, 0);
  const sfumatura = g.createLinearGradient(0, -55, 0, 45);
  sfumatura.addColorStop(0, metallo(1));
  sfumatura.addColorStop(1, metallo(0.5));
  g.fillStyle = sfumatura;
  g.fillText(simbolo, 0, -4);
}

/** apertura: 0 ali chiuse, 1 aperte. */
function disegnaAli(g: Disegno, aspetto: Aspetto, apertura: number) {
  if (apertura <= 0) return;
  const metallo = (k: number) => css(lungo(aspetto.metallo, k));
  for (const lato of [-1, 1]) {
    for (let i = aspetto.penne - 1; i >= 0; i--) {
      const f = i / Math.max(1, aspetto.penne - 1);
      const aperta = rimbalza(limita(apertura * 1.6 - f * 0.6));
      if (aperta <= 0) continue;
      g.save();
      g.scale(lato, 1);
      g.translate(52, -44 + f * 62);
      g.rotate(interpola(-1.5, interpola(-0.98, 0.42, f), aperta));
      const l = aspetto.lunghezzaPenne * (1 - 0.5 * f ** 1.3) * interpola(0.35, 1, limita(aperta));
      const w = aspetto.lunghezzaPenne * 0.085 + 4;
      const sopra: Punto[] = [[0, 0], [l * 0.35, -w], [l * 0.8, -w * 0.9], [l, -w * 1.9], [l * 0.5, 0]];
      const sotto: Punto[] = [[0, 0], [l * 0.5, 0], [l, -w * 1.9], [l * 0.86, w * 0.35], [l * 0.35, w]];
      poligono(g, sopra, metallo(lato < 0 ? 0.88 - f * 0.25 : 0.74 - f * 0.22));
      poligono(g, sotto, metallo(0.36 - f * 0.14));
      g.restore();
    }
  }
}

/** Anelli di pezzi irregolari con i vertici in comune: le crepe combaciano con la rottura. */
function creaFrammenti(): Frammento[] {
  const settori = 11;
  const raggi = [0, 34, 76, 230];
  const vertici = raggi.map((raggio, j) =>
    Array.from({ length: settori }, (_, i): Punto => {
      const esterno = j === raggi.length - 1;
      const angolo = ((i + (esterno ? 0.4 : casuale(-0.3, 0.3) + (j % 2) * 0.4)) / settori) * GIRO;
      const r = j && !esterno ? raggio * casuale(0.82, 1.18) : raggio;
      return [Math.cos(angolo) * r, Math.sin(angolo) * r - (esterno ? 0 : 6)];
    }),
  );
  const frammenti: Frammento[] = [];
  for (let j = 0; j < raggi.length - 1; j++) {
    for (let i = 0; i < settori; i++) {
      const n = (i + 1) % settori;
      const [dentro, fuori] = [vertici[j]!, vertici[j + 1]!];
      const punti = j ? [dentro[i]!, fuori[i]!, fuori[n]!, dentro[n]!] : [dentro[0]!, fuori[i]!, fuori[n]!];
      const cx = (dentro[i]![0] + fuori[i]![0] + fuori[n]![0]) / 3;
      const cy = (dentro[i]![1] + fuori[i]![1] + fuori[n]![1]) / 3;
      frammenti.push({
        punti,
        cx,
        cy,
        angolo: Math.atan2(cy, cx) + casuale(-0.25, 0.25),
        velocita: casuale(420, 900) * (1.25 - j * 0.12),
        rotazione: casuale(-7, 7),
        giro: casuale(3, 9),
        ritardo: casuale(0, 0.22),
      });
    }
  }
  return frammenti;
}

export class ScenaPromozione {
  readonly #canvas: HTMLCanvasElement;
  readonly #g: Disegno;
  readonly #opzioni: Opzioni;
  readonly #frammenti = creaFrammenti();
  #immagini!: Immagini;
  #particelle: Particella[] = [];
  /** Eventi che devono accadere una volta sola, già accaduti. */
  readonly #accaduti = new Set<string>();
  #richiesta = 0;
  #inizio = 0;
  #ultimo = 0;
  #t = 0;
  #tremore = 0;
  #rotazione = 0;
  #larghezza = 0;
  #altezza = 0;
  #densita = 1;
  #scala = 1;
  #osservatore: ResizeObserver;

  constructor(canvas: HTMLCanvasElement, opzioni: Opzioni) {
    this.#canvas = canvas;
    this.#g = canvas.getContext('2d')!;
    this.#opzioni = opzioni;
    this.#ridimensiona();
    this.#osservatore = new ResizeObserver(() => this.#ridimensiona());
    this.#osservatore.observe(canvas);
  }

  avvia() {
    this.#inizio = this.#ultimo = performance.now();
    this.#richiesta = requestAnimationFrame(this.#fotogramma);
  }

  /** Salta alla fine della sequenza. */
  salta() {
    this.#particelle = [];
    this.#tremore = 0;
    for (const evento of ['esplosione', 'impatto', ...CREPE.map((_, i) => `crepa${i}`)]) this.#accaduti.add(evento);
    this.#inizio = performance.now() - this.#durata * 1000 - 50;
  }

  distruggi() {
    cancelAnimationFrame(this.#richiesta);
    this.#osservatore.disconnect();
  }

  get #durata() {
    return this.#opzioni.ridotti ? MOMENTI_RIDOTTI.fine : T.fine;
  }

  #ridimensiona() {
    const { clientWidth, clientHeight } = this.#canvas;
    if (!clientWidth || !clientHeight) return;
    this.#larghezza = clientWidth;
    this.#altezza = clientHeight;
    this.#densita = Math.min(2, devicePixelRatio || 1);
    this.#canvas.width = clientWidth * this.#densita;
    this.#canvas.height = clientHeight * this.#densita;
    this.#scala = Math.min(clientWidth / 430, Math.max(200, clientHeight - ALTEZZA_TESTI) / 370);
    this.#preparaImmagini();
  }

  /** Gli stemmi si disegnano una volta sola su canvas nascosti: a ogni fotogramma si copia l'immagine. */
  #preparaImmagini() {
    const { prima, dopo, simbolo } = this.#opzioni;
    const q = this.#scala * this.#densita;
    const nuova = (disegna: (g: Disegno) => void) => {
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = Math.ceil(LATO * q);
      disegna(canvas.getContext('2d')!);
      return canvas;
    };
    const stemma = (aspetto: Aspetto, conAli: boolean) =>
      nuova((g) => {
        g.scale(q, q);
        g.translate(LATO / 2, LATO / 2);
        if (conAli) disegnaAli(g, aspetto, 1);
        disegnaStemma(g, aspetto, simbolo);
      });
    const incandescente = (immagine: HTMLCanvasElement, aspetto: Aspetto) =>
      nuova((g) => {
        g.drawImage(immagine, 0, 0);
        g.globalCompositeOperation = 'source-in';
        g.fillStyle = css(aspetto.metallo.at(-1)!);
        g.fillRect(0, 0, immagine.width, immagine.height);
      });
    const a = stemma(prima, true);
    const b = stemma(dopo, false);
    this.#immagini = { prima: a, primaBianca: incandescente(a, prima), dopo: b, dopoBianca: incandescente(b, dopo) };
  }

  #unaVolta(evento: string, istante: number, azione: () => void) {
    if (this.#t < istante || this.#accaduti.has(evento)) return;
    this.#accaduti.add(evento);
    azione();
  }

  #copia(nome: keyof Immagini, opacita = 1) {
    if (opacita <= 0) return;
    this.#g.globalAlpha = opacita;
    this.#g.drawImage(this.#immagini[nome], -LATO / 2, -LATO / 2, LATO, LATO);
    this.#g.globalAlpha = 1;
  }

  #alone(raggio: number, colore: Rgb, intensita: number) {
    if (intensita <= 0) return;
    const g = this.#g;
    const sfumatura = g.createRadialGradient(0, 0, 0, 0, 0, raggio);
    sfumatura.addColorStop(0, css(colore, intensita));
    sfumatura.addColorStop(0.35, css(colore, intensita * 0.38));
    sfumatura.addColorStop(1, css(colore, 0));
    g.fillStyle = sfumatura;
    g.fillRect(-raggio, -raggio, 2 * raggio, 2 * raggio);
  }

  readonly #fotogramma = (adesso: number) => {
    const dt = Math.min(0.04, (adesso - this.#ultimo) / 1000);
    this.#ultimo = adesso;
    const t = (this.#t = Math.max(0, (adesso - this.#inizio) / 1000));
    const { ridotti, onNuovoRank, onFine } = this.#opzioni;

    this.#unaVolta('nome', ridotti ? MOMENTI_RIDOTTI.nome : T.impatto + 0.12, onNuovoRank);
    this.#unaVolta('fine', this.#durata, onFine);

    /** Quanto la scena è già passata al nuovo rank. */
    const passaggio = ridotti ? tra(t, MOMENTI_RIDOTTI.dissolvenza, MOMENTI_RIDOTTI.fine) : tra(t, T.esplosione, T.impatto);
    const carica = !ridotti && t < T.esplosione ? tra(t, T.carica, T.silenzio) : 0;
    this.#sfondo(dt, passaggio, carica);

    const dondolio = ridotti ? 0 : Math.sin(adesso / 900) * 3;
    if (ridotti) this.#dissolvenza(passaggio);
    else if (t < T.esplosione) this.#stemmaCheSiCrepa(t, carica);
    else this.#esplosioneERinascita(t, dondolio);

    if (!ridotti) this.#effetti(t, dt);
    this.#richiesta = requestAnimationFrame(this.#fotogramma);
  };

  #sfondo(dt: number, passaggio: number, carica: number) {
    const g = this.#g;
    const { prima, dopo } = this.#opzioni;
    const [larghezza, altezza, d] = [this.#larghezza, this.#altezza, this.#densita];
    const [x, y] = [larghezza / 2, Math.max(200, altezza - ALTEZZA_TESTI) * 0.58];

    g.setTransform(d, 0, 0, d, 0, 0);
    const colore = (scuro: number) => {
      const base = mescolaRgb(prima.gemma[1]!, dopo.gemma[1]!, passaggio);
      return css(mescolaRgb(base, [0, 0, 0], scuro + carica * (1 - scuro) * 0.6));
    };
    const sfumatura = g.createRadialGradient(x, y, 0, x, y, Math.hypot(larghezza, altezza) * 0.62);
    sfumatura.addColorStop(0, colore(0.25));
    sfumatura.addColorStop(0.45, colore(0.6));
    sfumatura.addColorStop(1, colore(0.86));
    g.fillStyle = sfumatura;
    g.fillRect(0, 0, larghezza, altezza);

    this.#tremore *= Math.exp(-6 * dt);
    const s = this.#tremore + carica ** 2 * 5;
    g.translate(x + casuale(-s, s), y + casuale(-s, s));
    g.scale(this.#scala, this.#scala);
    if (!this.#opzioni.ridotti) this.#rotazione += dt * (0.06 + carica * 2.2);

    const raggi = this.#opzioni.ridotti ? passaggio * 0.1 : tra(this.#t, T.impatto, T.impatto + 0.5) * 0.17;
    if (raggi > 0) {
      g.fillStyle = css(dopo.metallo[2]!, raggi);
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * GIRO + this.#rotazione * 0.7;
        const w = i % 2 ? 0.09 : 0.05;
        poligonoAperto(g, [[0, 0], [Math.cos(a - w) * 900, Math.sin(a - w) * 900], [Math.cos(a + w) * 900, Math.sin(a + w) * 900]]);
      }
    }

    // Goniometro che gira dietro lo stemma.
    const r = interpola(172, 150, carica ** 2) + passaggio * 34;
    g.save();
    g.rotate(this.#rotazione);
    g.strokeStyle = css(mescolaRgb(prima.metallo[2]!, dopo.metallo[2]!, passaggio), 0.3 + carica * 0.4);
    g.lineWidth = 1;
    g.beginPath();
    g.arc(0, 0, r, 0, GIRO);
    for (let i = 0; i < 72; i++) {
      const a = (i / 72) * GIRO;
      const interno = r - (i % 6 ? 6 : 14);
      g.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      g.lineTo(Math.cos(a) * interno, Math.sin(a) * interno);
    }
    g.stroke();
    g.restore();

    g.globalCompositeOperation = 'lighter';
    this.#alone(230, prima.metallo[2]!, (1 - passaggio) * 0.25 + carica * 0.45);
    this.#alone(300, dopo.metallo[2]!, passaggio * 0.38);
    g.globalCompositeOperation = 'source-over';
  }

  #dissolvenza(passaggio: number) {
    this.#copia('prima', 1 - passaggio);
    this.#g.save();
    this.#g.globalAlpha = passaggio;
    disegnaAli(this.#g, this.#opzioni.dopo, passaggio > 0 ? 1 : 0);
    this.#g.restore();
    this.#copia('dopo', passaggio);
  }

  #stemmaCheSiCrepa(t: number, carica: number) {
    const g = this.#g;
    const silenzio = tra(t, T.silenzio, T.esplosione);
    const z = 1 + carica * 0.07 - silenzio * 0.24;
    g.save();
    g.scale(z, z);
    this.#copia('prima');
    g.save();
    g.globalCompositeOperation = 'lighter';
    g.lineCap = 'round';
    const chiaro = this.#opzioni.prima.metallo.at(-1)!;
    this.#frammenti.forEach((frammento, i) => {
      const inizio = CREPE[i % CREPE.length]!;
      const k = tra(t, inizio, inizio + 0.12);
      if (!k) return;
      const [a, b] = frammento.punti as [Punto, Punto];
      const lontananza = Math.hypot(...b);
      const m = lontananza > 125 ? 100 / lontananza : 1;
      for (const [spessore, opacita] of [[7, 0.28], [2.2, 1]] as const) {
        g.lineWidth = spessore;
        g.strokeStyle = css(chiaro, opacita);
        g.beginPath();
        g.moveTo(...a);
        g.lineTo(interpola(a[0], b[0] * m, k), interpola(a[1], b[1] * m, k));
        g.stroke();
      }
    });
    g.restore();
    this.#copia('primaBianca', carica ** 3 * 0.45 + silenzio * 0.55);
    g.restore();
  }

  #esplosioneERinascita(t: number, dondolio: number) {
    const g = this.#g;
    const e = t - T.esplosione;
    if (e < 1.1) {
      for (const f of this.#frammenti) {
        const d = ((f.velocita * (1 - Math.exp(-2.6 * e))) / 2.6) * 1.5;
        this.#pezzo(f, 'prima', Math.cos(f.angolo) * d, Math.sin(f.angolo) * d + e * e * 190, f.rotazione * e, Math.cos(f.giro * e), limita(1.5 - e * 1.5));
      }
    }
    if (t < T.impatto) {
      for (const f of this.#frammenti) {
        const k = tra(t, T.ricomposizione + f.ritardo * 0.6, T.impatto);
        if (!k) continue;
        const q = 1 - k ** 2.6;
        this.#pezzo(f, 'dopo', Math.cos(f.angolo + q * 1.4) * q * 330, Math.sin(f.angolo + q * 1.4) * q * 330, f.rotazione * q * 0.7, Math.cos(f.giro * q * 0.6), limita(k * 3));
      }
      return;
    }
    const u = t - T.impatto;
    const z = 1 + 0.22 * Math.exp(-9 * u) * Math.cos(u * 22);
    g.save();
    g.translate(0, dondolio * limita(u - 1));
    g.scale(z, z);
    disegnaAli(g, this.#opzioni.dopo, tra(t, T.impatto + 0.08, T.ali));
    this.#copia('dopo');
    this.#copia('dopoBianca', limita(1 - u * 2.4));
    this.#riflesso(t);
    g.restore();
  }

  #pezzo(f: Frammento, immagine: keyof Immagini, dx: number, dy: number, rotazione: number, schiaccia: number, opacita: number) {
    const g = this.#g;
    g.save();
    g.translate(f.cx + dx, f.cy + dy);
    g.rotate(rotazione);
    g.scale(schiaccia, 1);
    g.translate(-f.cx, -f.cy);
    poligono(g, f.punti);
    g.clip();
    this.#copia(immagine, opacita);
    g.restore();
  }

  /** Riflesso metallico che attraversa lo stemma ogni 4 secondi. */
  #riflesso(t: number) {
    if (t < T.riflesso) return;
    const k = tra((t - T.riflesso) % 4, 0, 0.75);
    if (k <= 0 || k >= 1) return;
    const g = this.#g;
    const x = interpola(-190, 190, k);
    const bianco = this.#opzioni.dopo.metallo.at(-1)!;
    const sfumatura = g.createLinearGradient(x - 34, 0, x + 34, 14);
    sfumatura.addColorStop(0, css(bianco, 0));
    sfumatura.addColorStop(0.5, css(bianco, 0.8));
    sfumatura.addColorStop(1, css(bianco, 0));
    g.save();
    poligono(g, SCUDO);
    g.clip();
    g.globalCompositeOperation = 'lighter';
    g.fillStyle = sfumatura;
    g.fillRect(-120, -160, 240, 320);
    g.restore();
  }

  #effetti(t: number, dt: number) {
    const g = this.#g;
    const chiaroPrima = this.#opzioni.prima.metallo.at(-1)!;
    const chiaroDopo = this.#opzioni.dopo.metallo.at(-1)!;
    const metalloDopo = this.#opzioni.dopo.metallo[2]!;
    const segno = () => SEGNI[Math.floor(Math.random() * SEGNI.length)]!;

    if (t > T.carica && t < T.silenzio && Math.random() < dt * 110) {
      this.#aggiungi(2, () => {
        const a = casuale(0, GIRO);
        const d = casuale(200, 330);
        return { x: Math.cos(a) * d, y: Math.sin(a) * d, vx: -Math.sin(a) * 130, vy: Math.cos(a) * 130, colore: chiaroPrima, durata: 1.1, gravita: 0, attrito: 0.4, attrazione: 900, segno: Math.random() < 0.3 ? segno() : '' };
      });
    }
    CREPE.forEach((istante, i) =>
      this.#unaVolta(`crepa${i}`, istante, () => {
        this.#tremore = 4 + i;
        this.#aggiungi(12, () => ({ ...raggiera(120, 330), colore: chiaroPrima, durata: casuale(0.3, 0.6) }));
      }),
    );
    this.#unaVolta('esplosione', T.esplosione, () => {
      this.#tremore = 17;
      this.#particelle = [];
      this.#aggiungi(130, () => ({ ...raggiera(180, 1050), colore: Math.random() < 0.5 ? chiaroPrima : metalloDopo, durata: casuale(0.5, 1.5) }));
      this.#aggiungi(18, () => ({ ...raggiera(250, 700), colore: metalloDopo, durata: casuale(0.9, 1.5), segno: segno(), spessore: casuale(1.6, 3.2) }));
    });
    this.#unaVolta('impatto', T.impatto, () => {
      this.#tremore = 11;
      this.#aggiungi(110, () => ({ ...raggiera(150, 850), colore: Math.random() < 0.4 ? chiaroDopo : metalloDopo, durata: casuale(0.6, 1.7) }));
    });
    if (t > T.impatto && Math.random() < dt * 22) {
      this.#aggiungi(1, () => ({ x: casuale(-260, 260), y: casuale(60, 190), vx: 0, vy: -casuale(20, 60), colore: metalloDopo, durata: casuale(2, 3.4), gravita: -14, attrito: 0.3 }));
    }

    g.globalCompositeOperation = 'lighter';
    this.#disegnaParticelle(dt);
    this.#onda(t, T.esplosione, chiaroPrima, 620);
    this.#onda(t, T.impatto, metalloDopo, 480);
    if (t > T.impatto) this.#alone(420, metalloDopo, Math.exp(-4 * (t - T.impatto)) * 0.6);
    g.globalCompositeOperation = 'source-over';

    // Un solo lampo ampio in tutta la sequenza, per chi è fotosensibile.
    const lampo = t > T.esplosione ? Math.exp(-5 * (t - T.esplosione)) * 0.85 : 0;
    if (lampo > 0.01) {
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.fillStyle = css(chiaroDopo, lampo);
      g.fillRect(0, 0, this.#canvas.width, this.#canvas.height);
    }
  }

  #onda(t: number, inizio: number, colore: Rgb, ampiezza: number) {
    const k = tra(t, inizio, inizio + 0.75);
    if (k <= 0 || k >= 1) return;
    const g = this.#g;
    g.strokeStyle = css(colore, (1 - k) * 0.9);
    for (const [quota, spessore] of [[1, 26 * (1 - k) + 1], [0.72, 2]] as const) {
      g.lineWidth = spessore;
      g.beginPath();
      g.arc(0, 0, rallenta(k) * ampiezza * quota, 0, GIRO);
      g.stroke();
    }
  }

  #aggiungi(quante: number, crea: () => Partial<Particella> & { vx: number; vy: number; colore: Rgb; durata: number }) {
    for (let i = 0; i < quante; i++) {
      const nuova = crea();
      this.#particelle.push({ x: 0, y: 0, spessore: casuale(1, 2.8), gravita: 120, attrito: 1.7, attrazione: 0, segno: '', vita: nuova.durata, ...nuova });
    }
  }

  #disegnaParticelle(dt: number) {
    const g = this.#g;
    this.#particelle = this.#particelle.filter((p) => (p.vita -= dt) > 0);
    for (const p of this.#particelle) {
      if (p.attrazione) {
        const d = Math.hypot(p.x, p.y) || 1;
        p.vx -= (p.x / d) * p.attrazione * dt;
        p.vy -= (p.y / d) * p.attrazione * dt;
        if (d < 22) p.vita = 0;
      }
      const freno = Math.exp(-p.attrito * dt);
      p.vx *= freno;
      p.vy = p.vy * freno + p.gravita * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      const colore = css(p.colore, limita((p.vita / p.durata) * 1.8) * limita((p.durata - p.vita) * 8));
      if (p.segno) {
        g.fillStyle = colore;
        g.font = `700 ${p.spessore * 9}px Georgia, serif`;
        g.textAlign = 'center';
        g.fillText(p.segno, p.x, p.y);
      } else {
        g.strokeStyle = colore;
        g.lineWidth = p.spessore;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(p.x, p.y);
        g.lineTo(p.x - p.vx * 0.035, p.y - p.vy * 0.035 - 0.1);
        g.stroke();
      }
    }
  }
}

function raggiera(minima: number, massima: number) {
  const angolo = casuale(0, GIRO);
  const velocita = casuale(minima, massima);
  return { vx: Math.cos(angolo) * velocita, vy: Math.sin(angolo) * velocita };
}

function poligonoAperto(g: Disegno, punti: readonly Punto[]) {
  poligono(g, punti);
  g.fill();
}
