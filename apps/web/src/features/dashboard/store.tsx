import { createContext, useContext, type ReactNode } from 'react';
import { useDashboardQuery } from './hooks/use-dashboard-query';

const DashboardContext = createContext<ReturnType<typeof useDashboardQuery> | null>(null);

export function DashboardProvider({ children }: { children: ReactNode }) {
  const query = useDashboardQuery();
  return <DashboardContext.Provider value={query}>{children}</DashboardContext.Provider>;
}

export function useDashboard() {
  const query = useContext(DashboardContext);
  if (!query) throw new Error('DashboardProvider is required');
  return query;
}
