import { useQuery } from '@tanstack/react-query';
import { readClientWorkspace } from '../service';

export function useClientWorkspaceQuery(clientId: string) {
  return useQuery({
    queryKey: ['fixture-client-workspace', clientId],
    queryFn: ({ signal }) => readClientWorkspace(clientId, signal),
    retry: false,
  });
}
