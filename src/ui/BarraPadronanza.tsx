import { t } from '../i18n';

export function BarraPadronanza({ valore }: { valore: number }) {
  return (
    <div className="flex items-center gap-3 text-sm">
      <div
        role="progressbar"
        aria-label={t('mappa.padronanza')}
        aria-valuenow={valore}
        aria-valuemin={0}
        aria-valuemax={100}
        className="h-2 grow overflow-hidden bg-rilievo"
      >
        <div className="h-full bg-positivo" style={{ width: `${valore}%` }} />
      </div>
      <span className="tabular-nums">{t('mappa.percentuale', { valore })}</span>
    </div>
  );
}
