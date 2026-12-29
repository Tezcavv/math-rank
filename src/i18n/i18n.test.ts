import { expect, test } from 'vitest';
import { t } from './index';

test('restituisce il testo della chiave', () => {
  expect(t('home.inCostruzione')).toBe('Il sito è in costruzione.');
});
