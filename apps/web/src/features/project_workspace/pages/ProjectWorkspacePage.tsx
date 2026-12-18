import { useTranslation } from 'react-i18next';
import { WorkspaceState } from '../../../design_system/components/WorkspaceLayout';
import { ProjectWorkspaceProvider, useWorkspace } from '../store';
import { ProjectOverview } from '../components/ProjectOverview';
import { ProjectTasks } from '../components/ProjectTasks';

function ProjectState() {
  const { t } = useTranslation();
  const { query } = useWorkspace();
  if (query.isPending) return <WorkspaceState state="pending" message={t('loadingProject')} />;
  if (query.isError && !query.data) return <WorkspaceState state="error" message={t('projectError')} />;
  if (!query.data) return <WorkspaceState state="not-found" message={t('projectNotFound')} />;
  return <><ProjectOverview /><ProjectTasks /></>;
}

export default function ProjectWorkspacePage({ id }: { id: string }) {
  const { t } = useTranslation();
  return <main id="main" tabIndex={-1}>
    <a className="back-link" href="/">{t('backToDashboard')}</a>
    <ProjectWorkspaceProvider id={id}><ProjectState /></ProjectWorkspaceProvider>
  </main>;
}
