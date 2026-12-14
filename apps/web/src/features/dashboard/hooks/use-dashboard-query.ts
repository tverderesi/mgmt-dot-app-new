import { useQuery } from '@tanstack/react-query';
import { readDashboard } from '../service';

export function useDashboardQuery() {
  return useQuery({ queryKey: ['fixture-dashboard'], queryFn: ({ signal }) => readDashboard(signal), retry: false });
}
