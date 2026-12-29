import { expect, test } from 'vitest';
import { t } from './index';

test('sostituisce i segnaposto', () => {
  expect(t('rank.lp', { lp: 42 })).toBe('42 LP');
});
