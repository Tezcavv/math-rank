import { numeroDivisione, rankDi } from '../domain/rank';
import { t } from '../i18n';

/** Nome completo, per esempio "Silver II". */
export function nomeRank(divisione: number): string {
  return [t(`rank.${rankDi(divisione)}`), numeroDivisione(divisione)].filter(Boolean).join(' ');
}
