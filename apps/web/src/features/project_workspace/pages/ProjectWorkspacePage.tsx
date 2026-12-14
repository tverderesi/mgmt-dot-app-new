import { useTranslation } from 'react-i18next';
import { MgmtProjectPage, MgmtWorkspaceState } from '@tverderesi/tessellate/mgmt';
import { ProjectWorkspaceProvider, useWorkspace } from '../store';
import { ProjectOverview } from '../components/ProjectOverview';
import { ProjectTasks } from '../components/ProjectTasks';

function ProjectState() {
  const { t } = useTranslation();
  const { query } = useWorkspace();
  if (query.isPending) return <MgmtWorkspaceState state="pending" message={t('loadingProject')} />;
  if (query.isError) return <MgmtWorkspaceState state="error" message={t('projectError')} />;
  if (!query.data) return <MgmtWorkspaceState state="not-found" message={t('projectNotFound')} />;
  return <><ProjectOverview /><ProjectTasks /></>;
}

export default function ProjectWorkspacePage({ id }: { id: string }) {
  const { t } = useTranslation();
  return <MgmtProjectPage back={{ href: '/', label: t('backToDashboard') }}>
    <ProjectWorkspaceProvider id={id}><ProjectState /></ProjectWorkspaceProvider>
  </MgmtProjectPage>;
}
