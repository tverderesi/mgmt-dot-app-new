import { useTranslation } from 'react-i18next';
import { Collection, CollectionCard } from '../../../design_system/components/Collection';
import { WorkspaceBanner, WorkspaceState } from '../../../design_system/components/WorkspaceLayout';
import { useClientWorkspace } from '../store';
import { ClientNameEditor } from './ClientNameEditor';

export function ClientWorkspaceContent() {
  const { t, i18n } = useTranslation();
  const { query } = useClientWorkspace();
  if (query.isPending) return <WorkspaceState state="pending" message={t('loadingClient')} />;
  if (query.isError) return <WorkspaceState state="error" message={t('clientError')}
    retry={{ label: t('retry'), disabled: query.isFetching, onClick: () => void query.refetch() }} />;
  if (!query.data) return <WorkspaceState state="not-found" message={t('clientNotFound')} />;
  const { client, projects } = query.data;
  return <>
    <WorkspaceBanner><h1>{client.name}</h1><p>{t('sample')}</p></WorkspaceBanner>
    <ClientNameEditor key={client.id} name={client.name} />
    <Collection title={t('projects')} count={projects.length}
      countLabel={projects.length.toLocaleString(i18n.language)} empty={t('emptyClientProjects')}>
      {projects.map((project) => <CollectionCard key={project.id} title={project.name}
        action={{
          href: `/?project=${encodeURIComponent(project.id)}`,
          label: t('openProject'),
          accessibleLabel: t('openNamedProject', { name: project.name }),
          tooltip: { title: t('projectTooltipTitle'), body: t('projectTooltipBody') },
        }} />)}
    </Collection>
  </>;
}
