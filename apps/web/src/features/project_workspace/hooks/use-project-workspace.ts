import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { loadProject, saveProjectTask } from '../service';
import { FixtureTaskConflict, loadFixtureProject, saveFixtureTask } from '../graphql-service';
import { projectProgress, type Change } from '../entities/project';

// Vite injects these built-ins; neither is an external Turbo input.
// eslint-disable-next-line turbo/no-undeclared-env-vars
const fixture = import.meta.env.DEV && import.meta.env.MODE === 'graphql-fixture';
const storage = {
  getItem: (key: string) => localStorage.getItem(key),
  setItem: (key: string, value: string) => localStorage.setItem(key, value),
};

export function useProjectWorkspace(id: string) {
  const queryKey = ['sample-project', id];
  const cache = useQueryClient();
  const query = useQuery({
    queryKey,
    queryFn: async () => fixture ? loadFixtureProject(id) : loadProject(id, storage),
    retry: false,
    // A stale fixture editor must explicitly refresh, never rebase on focus.
    refetchOnWindowFocus: !fixture,
    refetchOnReconnect: !fixture,
  });
  const mutation = useMutation({
    mutationFn: async (change: Change) => {
      if (!fixture) return saveProjectTask(id, change, storage);
      const project = query.data;
      if (!project || !('revision' in project) || typeof project.revision !== 'number') {
        throw new Error('Checklist revision unavailable');
      }
      return saveFixtureTask({ ...project, revision: project.revision }, change);
    },
    retry: false,
    onSuccess: (project) => cache.setQueryData(queryKey, project),
  });
  const needsRefresh = mutation.error instanceof FixtureTaskConflict;
  async function refresh() {
    const next = await query.refetch();
    if (next.isSuccess) mutation.reset();
  }
  return { query, mutation, fixture, needsRefresh, refresh, progress: query.data ? projectProgress(query.data.tasks) : null };
}
