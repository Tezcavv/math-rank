import { GIOCO } from '../domain/config';
import { lpMostrati, type StatoMateria } from '../domain/rank';
import { t } from '../i18n';

export function BarraLp({ stato }: { stato: Pick<StatoMateria, 'elo' | 'divisione'> }) {
  const lp = lpMostrati(stato);
  const massimo = GIOCO.puntiPerDivisione;
  const percentuale = Math.min(100, (lp / massimo) * 100);
  return (
    <div
      role="progressbar"
      aria-label={t('rank.barraLp')}
      aria-valuenow={Math.min(lp, massimo)}
      aria-valuemin={0}
      aria-valuemax={massimo}
      aria-valuetext={t('rank.lp', { lp })}
      className="h-3 -skew-x-20 overflow-hidden bg-rilievo"
    >
      <div className="h-full bg-accento transition-[width] duration-500" style={{ width: `${percentuale}%` }} />
    </div>
  );
}
