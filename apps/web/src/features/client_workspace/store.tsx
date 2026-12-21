import { createContext, useContext, type ReactNode } from 'react';
import { useClientWorkspaceQuery } from './hooks/use-client-workspace-query';

const ClientWorkspaceContext = createContext<ReturnType<typeof useClientWorkspaceQuery> | null>(null);

export function ClientWorkspaceProvider({ id, children }: { id: string; children: ReactNode }) {
  return <ClientWorkspaceContext.Provider value={useClientWorkspaceQuery(id)}>{children}</ClientWorkspaceContext.Provider>;
}

export function useClientWorkspace() {
  const query = useContext(ClientWorkspaceContext);
  if (!query) throw new Error('ClientWorkspaceProvider is required');
  return query;
}
