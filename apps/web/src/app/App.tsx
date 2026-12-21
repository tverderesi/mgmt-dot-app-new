import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { TooltipProvider } from '@tverderesi/tessellate/tooltip';
import { modes, useAppearance } from '../design_system/use-appearance';
import ClientWorkspacePage from '../features/client_workspace/pages/ClientWorkspacePage';
import DashboardPage from '../features/dashboard/pages/DashboardPage';
import ProjectWorkspacePage from '../features/project_workspace/pages/ProjectWorkspacePage';
import { languages } from './i18n';
import { Masthead } from './Masthead';

const query = new QueryClient();
const parameters = new URLSearchParams(window.location.search);
const projectId = parameters.get('project');
const clientId = parameters.get('client');
const languageNames = { en: 'English', 'pt-BR': 'Português (Brasil)', es: 'Español' };

export default function App() {
  const { t, i18n } = useTranslation();
  const { appearance, setAppearance } = useAppearance();
  return (
    <QueryClientProvider client={query}>
      <TooltipProvider>
        <Masthead
          skipLabel={t('skip')}
          wordmark={{ label: 'mgmt.app', href: '/', logoSrc: '/logo.svg' }}
          language={{
            label: t('language'),
            options: languages.map((locale) => ({ value: locale, label: languageNames[locale], lang: locale })),
            value: i18n.resolvedLanguage,
            onChange: (locale) => void i18n.changeLanguage(locale),
          }}
          appearance={{
            label: t('appearance'),
            options: modes.map((mode) => ({ value: mode, label: t(mode) })),
            value: appearance,
            onChange: (value) => { const next = modes.find((mode) => mode === value); if (next) setAppearance(next); },
          }}
        />
        {projectId !== null ? <ProjectWorkspacePage id={projectId} /> :
          clientId !== null ? <ClientWorkspacePage id={clientId} /> : <DashboardPage />}
      </TooltipProvider>
    </QueryClientProvider>
  );
}
