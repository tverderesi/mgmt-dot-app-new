import { useTranslation } from 'react-i18next';
import { MgmtProjectOverview } from '@tverderesi/tessellate/mgmt';
import { useWorkspace } from '../store';

export function ProjectOverview() {
  const { t, i18n } = useTranslation();
  const { query, progress } = useWorkspace();
  if (!query.data || !progress) return null;
  const { client, name, description } = query.data;
  return <MgmtProjectOverview client={client} name={name} description={description} heading={t('overview')}
    progress={{
      description: t('taskProgress', {
        completed: progress.completed.toLocaleString(i18n.language),
        total: progress.total.toLocaleString(i18n.language),
      }),
      accessibleLabel: t('progress', { name }),
      percent: progress.percent,
    }}
  />;
}
