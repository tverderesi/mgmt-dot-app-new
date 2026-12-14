import { useTranslation } from 'react-i18next';
import { DashboardContent } from '../components/DashboardContent';
import { DashboardProvider } from '../store';

export default function DashboardPage() {
  const { t } = useTranslation();
  return <main id="main" tabIndex={-1}><h1>{t('dashboard')}</h1><p>{t('sample')}</p><DashboardProvider><DashboardContent /></DashboardProvider></main>;
}
