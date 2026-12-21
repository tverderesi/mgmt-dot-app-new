import { sampleClients, sampleProjects } from '../../fixtures/project-catalog';
import { sampleCatalogSchema } from '../../fixtures/catalog-contract';

export async function readDashboard(signal: AbortSignal) {
  signal.throwIfAborted();
  return sampleCatalogSchema.parse({ clients: sampleClients, projects: sampleProjects });
}
