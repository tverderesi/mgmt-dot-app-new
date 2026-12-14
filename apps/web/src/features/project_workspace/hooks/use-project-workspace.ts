import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { loadProject, saveProjectTask } from '../service';
import { projectProgress, type Change } from '../entities/project';

const storage = {
  getItem: (key: string) => localStorage.getItem(key),
  setItem: (key: string, value: string) => localStorage.setItem(key, value),
};

export function useProjectWorkspace(id: string) {
  const queryKey = ['sample-project', id];
  const cache = useQueryClient();
  const query = useQuery({ queryKey, queryFn: () => loadProject(id, storage), retry: false });
  const mutation = useMutation({
    mutationFn: async (change: Change) => saveProjectTask(id, change, storage),
    onSuccess: (project) => cache.setQueryData(queryKey, project),
  });
  return { query, mutation, progress: query.data ? projectProgress(query.data.tasks) : null };
}
