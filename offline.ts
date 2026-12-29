import { createHash } from 'node:crypto';
import type { Plugin } from 'vite';
import { NOME_APP } from './src/nome.ts';

/*
 * Rende l'app installabile e utilizzabile senza rete.
 *
 * Il service worker è uno script che il browser tiene tra la pagina e la rete. Alla prima visita salva tutti i
 * file del sito; dalle visite successive li fornisce lui, anche offline. Quando si pubblica una versione nuova la
 * scarica in disparte e la attiva solo dopo che tutte le schede dell'app sono state chiuse: così una pagina aperta
 * non si trova mai con metà file vecchi e metà nuovi.
 */

/** Uguale a --color-sfondo in src/tema.css: il browser lo usa prima di caricare il CSS. */
const COLORE_SFONDO = '#09181f';
const ICONE = [192, 512];
/** I siti GitHub Pages dello stesso account condividono le cache: si toccano solo quelle con questo prefisso. */
const PREFISSO_CACHE = 'studio-matematica-';

export function offline(): Plugin {
  return {
    name: 'offline',
    apply: 'build',
    enforce: 'post',
    transformIndexHtml: () => [
      { tag: 'link', attrs: { rel: 'manifest', href: './app.webmanifest' } },
      { tag: 'link', attrs: { rel: 'icon', href: './icone/icona-192.png' } },
      { tag: 'link', attrs: { rel: 'apple-touch-icon', href: './icone/icona-192.png' } },
      { tag: 'meta', attrs: { name: 'theme-color', content: COLORE_SFONDO } },
    ],
    generateBundle(_, bundle) {
      const manifest = JSON.stringify({
        name: NOME_APP,
        short_name: NOME_APP,
        lang: 'it',
        id: './',
        start_url: './',
        scope: './',
        display: 'standalone',
        background_color: COLORE_SFONDO,
        theme_color: COLORE_SFONDO,
        icons: ICONE.map((lato) => ({
          src: `./icone/icona-${lato}.png`,
          sizes: `${lato}x${lato}`,
          type: 'image/png',
          purpose: 'any maskable',
        })),
      });
      this.emitFile({ type: 'asset', fileName: 'app.webmanifest', source: manifest });

      const impronta = createHash('sha256').update(manifest);
      // I font .woff e .ttf servono solo a browser troppo vecchi per quest'app.
      const file = Object.keys(bundle).filter((nome) => !/\.(woff|ttf)$/.test(nome));
      for (const nome of file.sort()) {
        const voce = bundle[nome]!;
        impronta.update(nome).update(voce.type === 'chunk' ? voce.code : voce.source);
      }
      const daSalvare = [...file, 'app.webmanifest', ...ICONE.map((lato) => `icone/icona-${lato}.png`)];
      const source = serviceWorker(PREFISSO_CACHE + impronta.digest('hex').slice(0, 16), daSalvare);
      this.emitFile({ type: 'asset', fileName: 'sw.js', source });
    },
  };
}

const serviceWorker = (cache: string, file: string[]) => `
const CACHE = ${JSON.stringify(cache)};
const FILE = ${JSON.stringify([...new Set(file)])};

addEventListener('install', (evento) => {
  // "reload" evita di salvare una copia vecchia rimasta nella cache normale del browser.
  const richieste = FILE.map((file) => new Request(file, { cache: 'reload' }));
  evento.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(richieste)));
});

addEventListener('activate', (evento) => {
  const vecchia = (nome) => nome.startsWith(${JSON.stringify(PREFISSO_CACHE)}) && nome !== CACHE;
  evento.waitUntil(
    caches.keys()
      .then((nomi) => Promise.all(nomi.filter(vecchia).map((nome) => caches.delete(nome))))
      .then(() => clients.claim()),
  );
});

addEventListener('fetch', (evento) => {
  const { request } = evento;
  if (request.method !== 'GET' || !request.url.startsWith(registration.scope)) return;
  const cercato = request.mode === 'navigate' ? 'index.html' : request;
  evento.respondWith(
    caches.open(CACHE)
      // ignoreVary: i file sono uguali per tutti, qualunque intestazione mandi il browser.
      .then((cache) => cache.match(cercato, { ignoreSearch: true, ignoreVary: true }))
      .then((salvato) => salvato ?? fetch(request)),
  );
});
`.trimStart();
