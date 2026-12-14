import { useTranslation } from 'react-i18next';
import { Collection } from '../../../design_system/Collection';
import { Tooltip } from '../../../design_system/Tooltip';
import { useDashboard } from '../store';

export function DashboardContent() {
  const { t } = useTranslation();
  const query = useDashboard();
  if (query.isPending) return <p role="status">{t('loading')}</p>;
  if (query.isError) return <div role="alert"><p>{t('error')}</p><button type="button" disabled={query.isFetching} onClick={() => void query.refetch()}>{t('retry')}</button></div>;
  const { projects, clients } = query.data;
  const clientNames = new Map(clients.map(({ id, name }) => [id, name]));
  return (
    <>
      <Collection title={t('projects')} count={projects.length} empty={t('emptyProjects')}>
        {projects.map((project) => (
          <li key={project.id}>
            <h3>{project.name}</h3>
            <p>{clientNames.get(project.clientId)}</p>
            <Tooltip title={t('projectTooltipTitle')} body={t('projectTooltipBody')}>
              <a className="rose-action" href={`/?project=${encodeURIComponent(project.id)}`} aria-label={t('openNamedProject', { name: project.name })}>
                {t('openProject')}
              </a>
            </Tooltip>
          </li>
        ))}
      </Collection>
      <Collection title={t('clients')} count={clients.length} empty={t('emptyClients')}>
        {clients.map((client) => <li key={client.id}><h3>{client.name}</h3></li>)}
      </Collection>
    </>
  );
}
