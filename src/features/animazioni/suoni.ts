import { CREPE, MOMENTI as T, MOMENTI_RIDOTTI } from './momenti';

/* Suoni generati con Web Audio: nessun file audio. I browser li permettono solo dopo un clic dell'utente. */

let contesto: AudioContext | null = null;
let volume: GainNode | null = null;

export function fermaSuoni() {
  if (!volume || !contesto) return;
  const daSpegnere = volume;
  volume = null;
  daSpegnere.gain.setTargetAtTime(0, contesto.currentTime, 0.03);
  setTimeout(() => daSpegnere.disconnect(), 300);
}

type Nota = { a: number; frequenza: number; durata: number; volume: number; tipo?: OscillatorType; fino?: number; attacco?: number };
type Rumore = { a: number; durata: number; volume: number; filtro: BiquadFilterType; da: number; fino: number; attacco?: number };

/** Prepara gli strumenti; null se l'audio non è disponibile: l'app deve funzionare lo stesso. */
function strumenti() {
  fermaSuoni();
  try {
    contesto ??= new AudioContext();
    void contesto.resume();
  } catch {
    return null;
  }
  const ac = contesto;
  const inizio = ac.currentTime + 0.02;
  const uscita = (volume = ac.createGain());
  uscita.gain.value = 0.5;
  uscita.connect(ac.createDynamicsCompressor()).connect(ac.destination);

  const inviluppo = (a: number, livello: number, durata: number, attacco: number) => {
    const nodo = ac.createGain();
    nodo.gain.setValueAtTime(0.0001, inizio + a);
    nodo.gain.exponentialRampToValueAtTime(livello, inizio + a + attacco);
    nodo.gain.exponentialRampToValueAtTime(0.0001, inizio + a + durata);
    nodo.connect(uscita);
    return nodo;
  };
  const nota = ({ a, frequenza, durata, volume: v, tipo = 'sine', fino = frequenza, attacco = 0.008 }: Nota) => {
    const oscillatore = ac.createOscillator();
    oscillatore.type = tipo;
    oscillatore.frequency.setValueAtTime(frequenza, inizio + a);
    oscillatore.frequency.exponentialRampToValueAtTime(fino, inizio + a + durata);
    oscillatore.connect(inviluppo(a, v, durata, attacco));
    oscillatore.start(inizio + a);
    oscillatore.stop(inizio + a + durata);
  };
  const campioni = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
  const dati = campioni.getChannelData(0);
  for (let i = 0; i < dati.length; i++) dati[i] = Math.random() * 2 - 1;
  const rumore = ({ a, durata, volume: v, filtro, da, fino, attacco = 0.008 }: Rumore) => {
    const sorgente = ac.createBufferSource();
    sorgente.buffer = campioni;
    const nodo = ac.createBiquadFilter();
    nodo.type = filtro;
    nodo.frequency.setValueAtTime(da, inizio + a);
    nodo.frequency.exponentialRampToValueAtTime(fino, inizio + a + durata);
    sorgente.connect(nodo).connect(inviluppo(a, v, durata, attacco));
    sorgente.start(inizio + a);
    sorgente.stop(inizio + a + durata);
  };
  const campane = (a: number, v: number, note = [587, 740, 880, 1175, 1480]) =>
    note.forEach((frequenza, i) => {
      nota({ a: a + i * 0.085, frequenza, durata: 1.5, volume: v, tipo: 'triangle' });
      nota({ a: a + i * 0.085, frequenza: frequenza * 2.01, durata: 0.7, volume: v * 0.3 });
    });
  return { nota, rumore, campane };
}

export function suonaDivisione() {
  strumenti()?.campane(0, 0.14, [587, 880, 1175]);
}

export function suonaPromozione(ridotti: boolean) {
  const s = strumenti();
  if (!s) return;
  if (ridotti) return s.campane(MOMENTI_RIDOTTI.nome, 0.16);

  for (let i = 0; i < 8; i++) s.nota({ a: i * 0.1, frequenza: 520 * 2 ** (i / 8), durata: 0.14, volume: 0.16, tipo: 'triangle' });
  s.rumore({ a: T.carica, durata: 1.32, volume: 0.4, filtro: 'bandpass', da: 200, fino: 4200, attacco: 1.25 });
  s.nota({ a: T.carica, frequenza: 55, durata: 1.32, volume: 0.3, tipo: 'sawtooth', fino: 220, attacco: 1.25 });
  CREPE.forEach((a, i) => {
    s.rumore({ a, durata: 0.13, volume: 0.55 + i * 0.08, filtro: 'highpass', da: 2600, fino: 1200 });
    s.nota({ a, frequenza: 1900 + i * 260, durata: 0.09, volume: 0.14, tipo: 'square', fino: 500 });
  });
  s.rumore({ a: T.esplosione, durata: 1.3, volume: 1.1, filtro: 'lowpass', da: 6500, fino: 90 });
  s.nota({ a: T.esplosione, frequenza: 130, durata: 1.2, volume: 1.1, fino: 32 });
  s.rumore({ a: T.ricomposizione, durata: 0.6, volume: 0.4, filtro: 'bandpass', da: 300, fino: 3000, attacco: 0.56 });
  s.nota({ a: T.impatto, frequenza: 170, durata: 0.8, volume: 1, fino: 42 });
  s.rumore({ a: T.impatto, durata: 0.5, volume: 0.7, filtro: 'lowpass', da: 4000, fino: 200 });
  for (const frequenza of [146.8, 220, 293.7, 370, 440]) {
    s.nota({ a: T.impatto, frequenza, durata: 2.3, volume: 0.11, tipo: 'sawtooth', attacco: 0.03 });
    s.nota({ a: T.impatto, frequenza: frequenza * 1.004, durata: 2.3, volume: 0.08, tipo: 'triangle', attacco: 0.03 });
  }
  s.campane(T.impatto + 0.35, 0.17);
}
