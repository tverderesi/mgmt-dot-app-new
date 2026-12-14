import { useTranslation } from 'react-i18next';
import { WorkspaceBanner } from '../../../design_system/components/WorkspaceLayout';
import { DashboardContent } from '../components/DashboardContent';
import { DashboardProvider } from '../store';

export default function DashboardPage() {
  const { t } = useTranslation();
  return <main id="main" tabIndex={-1}>
    <WorkspaceBanner><h1>{t('dashboard')}</h1><p>{t('sample')}</p></WorkspaceBanner>
    <DashboardProvider><DashboardContent /></DashboardProvider>
  </main>;
}
