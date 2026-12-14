import { useTranslation } from 'react-i18next';
import { MgmtDashboardPage } from '@tverderesi/tessellate/mgmt';
import { DashboardContent } from '../components/DashboardContent';
import { DashboardProvider } from '../store';

export default function DashboardPage() {
  const { t } = useTranslation();
  return <MgmtDashboardPage title={t('dashboard')} description={t('sample')}>
    <DashboardProvider><DashboardContent /></DashboardProvider>
  </MgmtDashboardPage>;
}
