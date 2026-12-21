import { useTranslation } from 'react-i18next';
import { WorkspaceState } from '../../../design_system/components/WorkspaceLayout';
import { Collection, CollectionCard } from '../../../design_system/components/Collection';
import { useDashboard } from '../store';

export function DashboardContent() {
  const { t, i18n } = useTranslation();
  const query = useDashboard();
  if (query.isPending) return <WorkspaceState state="pending" message={t('loading')} />;
  if (query.isError) return <WorkspaceState state="error" message={t('error')}
    retry={{ disabled: query.isFetching, label: t('retry'), onClick: () => void query.refetch() }} />;
  const { projects, clients } = query.data;
  const clientNames = new Map(clients.map(({ id, name }) => [id, name]));
  return (
    <>
      <Collection title={t('projects')} count={projects.length}
        countLabel={projects.length.toLocaleString(i18n.language)} empty={t('emptyProjects')}>
        {projects.map((project) => (
          <CollectionCard key={project.id} title={project.name} subtitle={clientNames.get(project.clientId)}
            action={{
              href: `/?project=${encodeURIComponent(project.id)}`,
              label: t('openProject'),
              accessibleLabel: t('openNamedProject', { name: project.name }),
              tooltip: { title: t('projectTooltipTitle'), body: t('projectTooltipBody') },
            }}
          />
        ))}
      </Collection>
      <Collection title={t('clients')} count={clients.length}
        countLabel={clients.length.toLocaleString(i18n.language)} empty={t('emptyClients')}>
        {clients.map((client) => <CollectionCard key={client.id} title={client.name}
          action={{
            href: `/?client=${encodeURIComponent(client.id)}`,
            label: t('openClient'),
            accessibleLabel: t('openNamedClient', { name: client.name }),
            tooltip: { title: t('clientTooltipTitle'), body: t('clientTooltipBody') },
          }} />)}
      </Collection>
    </>
  );
}
