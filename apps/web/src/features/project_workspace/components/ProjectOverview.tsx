import { useId } from 'react';
import { Progress } from '@tverderesi/tessellate/progress';
import { useTranslation } from 'react-i18next';
import { WorkspaceBanner } from '../../../design_system/components/WorkspaceLayout';
import { useWorkspace } from '../store';

export function ProjectOverview() {
  const headingId = useId();
  const { t, i18n } = useTranslation();
  const { query, progress } = useWorkspace();
  if (!query.data || !progress) return null;
  const { client, name, description } = query.data;
  const progressLabel = t('taskProgress', {
    completed: progress.completed.toLocaleString(i18n.language),
    total: progress.total.toLocaleString(i18n.language),
  });
  return <>
    <WorkspaceBanner><p>{client}</p><h1>{name}</h1></WorkspaceBanner>
    <section className="collection project-overview" aria-labelledby={headingId}>
      <div><h2 id={headingId}>{t('overview')}</h2><p>{description}</p></div>
      <div>
        <p>{progressLabel}</p>
        <Progress aria-label={t('progress', { name })} value={progress.percent} max={100} />
      </div>
    </section>
  </>;
}
