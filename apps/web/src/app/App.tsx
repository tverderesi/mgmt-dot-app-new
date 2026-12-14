import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { TooltipProvider } from '@tverderesi/shared-ds/tooltip';
import { modes, useAppearance } from '../design_system/use-appearance';
import DashboardPage from '../features/dashboard/pages/DashboardPage';
import ProjectWorkspacePage from '../features/project_workspace/pages/ProjectWorkspacePage';
import { languages } from './i18n';

const query = new QueryClient();
const projectId = new URLSearchParams(window.location.search).get('project');
const languageNames = { en: 'English', 'pt-BR': 'Português (Brasil)', es: 'Español' };

export default function App() {
  const { t, i18n } = useTranslation();
  const { appearance, setAppearance } = useAppearance();
  return (
    <QueryClientProvider client={query}>
      <TooltipProvider>
        <a className="skip" href="#main">{t('skip')}</a>
        <header className="masthead">
          <a className="wordmark" href="/"><img src="/logo.svg" alt="" width="26" height="26" />mgmt.app</a>
          <div className="settings">
            <label>{t('language')} <select onChange={(event) => void i18n.changeLanguage(event.currentTarget.value)} value={i18n.resolvedLanguage}>
              {languages.map((locale) => <option key={locale} value={locale} lang={locale}>{languageNames[locale]}</option>)}
            </select></label>
            <label>{t('appearance')} <select onChange={(event) => { const next = modes.find((mode) => mode === event.currentTarget.value); if (next) setAppearance(next); }} value={appearance}>
              {modes.map((mode) => <option key={mode} value={mode}>{t(mode)}</option>)}
            </select></label>
          </div>
        </header>
        {projectId === null ? <DashboardPage /> : <ProjectWorkspacePage id={projectId} />}
      </TooltipProvider>
    </QueryClientProvider>
  );
}
