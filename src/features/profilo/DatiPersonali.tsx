import { useState, type ChangeEvent } from 'react';
import type { Progressi } from '../../domain/progressi';
import { t, type ChiaveTesto } from '../../i18n';
import { DatiNonValidi, leggiFile, scriviFile } from '../../storage/formato';
import { Pulsante } from '../../ui/Pulsante';
import { scaricaFile } from '../../ui/scaricaFile';
import type { Aggiorna } from '../useProgressi';

const risposteRegistrate = ({ materie }: Progressi) =>
  Object.values(materie).reduce((somma, materia) => somma + materia.registro.length, 0);

/** Esportazione e importazione dei progressi su file. */
export function DatiPersonali({ progressi, aggiorna }: { progressi: Progressi; aggiorna: Aggiorna }) {
  const [daImportare, setDaImportare] = useState<Progressi | null>(null);
  const [messaggio, setMessaggio] = useState<ChiaveTesto | null>(null);

  function esporta() {
    const adesso = new Date();
    scaricaFile(`progressi-${adesso.toISOString().slice(0, 10)}.json`, scriviFile(progressi, adesso));
    setMessaggio('dati.esportati');
  }

  async function scegliFile(evento: ChangeEvent<HTMLInputElement>) {
    const campo = evento.currentTarget;
    const file = campo.files?.[0];
    if (!file) return;
    setMessaggio(null);
    try {
      setDaImportare(leggiFile(await file.text()));
    } catch (errore) {
      setDaImportare(null);
      const futura = errore instanceof DatiNonValidi && errore.motivo === 'futura';
      setMessaggio(futura ? 'dati.fileFuturo' : 'dati.fileNonValido');
    }
    // Così si può scegliere di nuovo lo stesso file.
    campo.value = '';
  }

  function conferma() {
    if (daImportare) aggiorna(() => daImportare);
    setDaImportare(null);
    setMessaggio('dati.importati');
  }

  return (
    <section className="mt-10">
      <h2 className="text-2xl font-bold">{t('dati.titolo')}</h2>
      <p className="my-3">{t('dati.avviso')}</p>
      <div className="flex flex-wrap gap-3">
        <Pulsante onClick={esporta}>{t('dati.esporta')}</Pulsante>
        <label className="inline-flex min-h-12 cursor-pointer items-center rounded-riquadro border border-bordo bg-superficie px-5 font-bold focus-within:outline-3 focus-within:outline-offset-3">
          {t('dati.importa')}
          <input type="file" accept=".json,application/json" onChange={scegliFile} className="sr-only" />
        </label>
      </div>
      <p role="status" className="min-h-6 py-3 text-accento">
        {messaggio && t(messaggio)}
      </p>
      {daImportare && (
        <div className="rounded-riquadro border border-accento bg-superficie p-4">
          <p className="mb-4">
            {t('dati.conferma', {
              attuali: risposteRegistrate(progressi),
              nuove: risposteRegistrate(daImportare),
            })}
          </p>
          <div className="flex flex-wrap gap-3">
            <Pulsante onClick={conferma}>{t('dati.sostituisci')}</Pulsante>
            <Pulsante aspetto="secondario" onClick={() => setDaImportare(null)}>
              {t('dati.annulla')}
            </Pulsante>
          </div>
        </div>
      )}
    </section>
  );
}
