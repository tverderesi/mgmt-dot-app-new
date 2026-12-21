import { useTranslation } from 'react-i18next';
import { ClientWorkspaceContent } from '../components/ClientWorkspaceContent';
import { ClientWorkspaceProvider } from '../store';

export default function ClientWorkspacePage({ id }: { id: string }) {
  const { t } = useTranslation();
  return <main id="main" tabIndex={-1}>
    <a className="back-link" href="/">{t('backToDashboard')}</a>
    <ClientWorkspaceProvider id={id}><ClientWorkspaceContent /></ClientWorkspaceProvider>
  </main>;
}
