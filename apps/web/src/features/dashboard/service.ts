import { sampleClients, sampleProjects } from '../../fixtures/project-catalog';
import { dashboardSchema } from './entities/dashboard';

export async function readDashboard(signal: AbortSignal) {
  signal.throwIfAborted();
  return dashboardSchema.parse({ clients: sampleClients, projects: sampleProjects });
}
