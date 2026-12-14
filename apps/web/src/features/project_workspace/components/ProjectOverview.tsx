import { useTranslation } from 'react-i18next';
import { WorkspaceBanner } from '../../../design_system/WorkspaceBanner';
import { useWorkspace } from '../store';

export function ProjectOverview() {
  const { t, i18n } = useTranslation();
  const { query, progress } = useWorkspace();
  if (!query.data || !progress) return null;
  const { client, name, description } = query.data;
  return <>
    <WorkspaceBanner><p>{client}</p><h1>{name}</h1></WorkspaceBanner>
    <section className="collection project-overview" aria-labelledby="overview">
      <div><h2 id="overview">{t('overview')}</h2><p>{description}</p></div>
      <div>
        <p>{t('taskProgress', { completed: progress.completed.toLocaleString(i18n.language), total: progress.total.toLocaleString(i18n.language) })}</p>
        <progress aria-label={t('progress', { name })} value={progress.percent} max={100} />
      </div>
    </section>
  </>;
}
