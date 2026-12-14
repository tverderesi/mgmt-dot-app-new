import { createContext, useContext, type ReactNode } from 'react';
import { useProjectWorkspace } from './hooks/use-project-workspace';

const ProjectContext = createContext<ReturnType<typeof useProjectWorkspace> | null>(null);

export function ProjectWorkspaceProvider({ id, children }: { id: string; children: ReactNode }) {
  const workspace = useProjectWorkspace(id);
  return <ProjectContext.Provider value={workspace}>{children}</ProjectContext.Provider>;
}

export function useWorkspace() {
  const context = useContext(ProjectContext);
  if (!context) throw new Error('ProjectWorkspaceProvider is required');
  return context;
}
