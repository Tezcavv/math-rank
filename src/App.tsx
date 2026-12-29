import { NOME_APP } from './nome';
import { t } from './i18n';

export function App() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-16">
      <h1 className="font-titolo text-6xl">{NOME_APP}</h1>
      <p className="mt-4 text-xl">{t('home.titolo')}</p>
      <p className="mt-2 text-tenue">{t('home.inCostruzione')}</p>
    </main>
  );
}
