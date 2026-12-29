import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { readClientWorkspace, saveClientName } from '../service';

export function useClientWorkspaceQuery(clientId: string) {
  const cache = useQueryClient();
  const queryKey = ['fixture-client-workspace', clientId];
  const query = useQuery({
    queryKey,
    queryFn: ({ signal }) => readClientWorkspace(clientId, signal),
    retry: false,
  });
  const mutation = useMutation({
    mutationFn: async (name: string) => saveClientName(clientId, name),
    retry: false,
    onSuccess: (workspace) => {
      cache.setQueryData(queryKey, workspace);
      void cache.invalidateQueries({ queryKey: ['fixture-dashboard'] });
      void cache.invalidateQueries({ queryKey: ['sample-project'] });
    },
  });
  return { query, mutation };
}
