import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { ArchivioIndexedDb } from './storage/archivioIndexedDb';
import './tema.css';

// Permette di usare l'app senza rete: vedi offline.ts. In sviluppo nasconderebbe le modifiche.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  void navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(console.warn);
}

const archivio = new ArchivioIndexedDb();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App archivio={archivio} />
  </StrictMode>,
);
