import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { modes, useAppearance } from '../design_system/use-appearance';
import DashboardPage from '../features/dashboard/pages/DashboardPage';
import { languages } from './i18n';

const query = new QueryClient();
const languageNames = { en: 'English', 'pt-BR': 'Português (Brasil)', es: 'Español' };

export default function App() {
  const { t, i18n } = useTranslation();
  const { appearance, setAppearance } = useAppearance();
  return (
    <QueryClientProvider client={query}>
      <a className="skip" href="#main">{t('skip')}</a>
      <header className="masthead">
        <strong>mgmt.app</strong>
        <div className="settings">
          <label>{t('language')} <select onChange={(event) => void i18n.changeLanguage(event.currentTarget.value)} value={i18n.resolvedLanguage}>
            {languages.map((locale) => <option key={locale} value={locale} lang={locale}>{languageNames[locale]}</option>)}
          </select></label>
          <label>{t('appearance')} <select onChange={(event) => { const next = modes.find((mode) => mode === event.currentTarget.value); if (next) setAppearance(next); }} value={appearance}>
            {modes.map((mode) => <option key={mode} value={mode}>{t(mode)}</option>)}
          </select></label>
        </div>
      </header>
      <DashboardPage />
    </QueryClientProvider>
  );
}
