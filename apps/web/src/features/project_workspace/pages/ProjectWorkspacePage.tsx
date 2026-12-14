import { useTranslation } from 'react-i18next';
import { ProjectWorkspaceProvider, useWorkspace } from '../store';
import { ProjectOverview } from '../components/ProjectOverview';
import { ProjectTasks } from '../components/ProjectTasks';

function ProjectState() {
  const { t } = useTranslation();
  const { query } = useWorkspace();
  if (query.isPending) return <p role="status">{t('loadingProject')}</p>;
  if (query.isError) return <p role="alert">{t('projectError')}</p>;
  if (!query.data) return <h1>{t('projectNotFound')}</h1>;
  return <><ProjectOverview /><ProjectTasks /></>;
}

export default function ProjectWorkspacePage({ id }: { id: string }) {
  const { t } = useTranslation();
  return <main id="main" tabIndex={-1}>
    <a className="back-link" href="/">{t('backToDashboard')}</a>
    <ProjectWorkspaceProvider id={id}><ProjectState /></ProjectWorkspaceProvider>
  </main>;
}
