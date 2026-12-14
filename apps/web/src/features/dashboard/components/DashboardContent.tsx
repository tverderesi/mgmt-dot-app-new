import { useTranslation } from 'react-i18next';
import { MgmtCollection, MgmtCollectionCard, MgmtWorkspaceState } from '@tverderesi/tessellate/mgmt';
import { useDashboard } from '../store';

export function DashboardContent() {
  const { t, i18n } = useTranslation();
  const query = useDashboard();
  if (query.isPending) return <MgmtWorkspaceState state="pending" message={t('loading')} />;
  if (query.isError) return <MgmtWorkspaceState state="error" message={t('error')}
    retry={{ disabled: query.isFetching, label: t('retry'), onClick: () => void query.refetch() }} />;
  const { projects, clients } = query.data;
  const clientNames = new Map(clients.map(({ id, name }) => [id, name]));
  return (
    <>
      <MgmtCollection title={t('projects')} count={projects.length}
        countLabel={projects.length.toLocaleString(i18n.language)} empty={t('emptyProjects')}>
        {projects.map((project) => (
          <MgmtCollectionCard key={project.id} title={project.name} subtitle={clientNames.get(project.clientId)}
            action={{
              href: `/?project=${encodeURIComponent(project.id)}`,
              label: t('openProject'),
              accessibleLabel: t('openNamedProject', { name: project.name }),
              tooltip: { title: t('projectTooltipTitle'), body: t('projectTooltipBody') },
            }}
          />
        ))}
      </MgmtCollection>
      <MgmtCollection title={t('clients')} count={clients.length}
        countLabel={clients.length.toLocaleString(i18n.language)} empty={t('emptyClients')}>
        {clients.map((client) => <MgmtCollectionCard key={client.id} title={client.name} />)}
      </MgmtCollection>
    </>
  );
}
