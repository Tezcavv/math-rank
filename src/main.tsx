import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { ArchivioIndexedDb } from './storage/archivioIndexedDb';
import './tema.css';

const archivio = new ArchivioIndexedDb();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App archivio={archivio} />
  </StrictMode>,
);
