import { sampleProjects } from '../../fixtures/project-catalog';
import { browserClientNameStorage, readSampleClients, type ClientNameStorage } from '../../fixtures/client-names';
import { sampleCatalogSchema } from '../../fixtures/catalog-contract';

export async function readDashboard(signal: AbortSignal, storage: Pick<ClientNameStorage, 'getItem'> = browserClientNameStorage) {
  signal.throwIfAborted();
  return sampleCatalogSchema.parse({ clients: readSampleClients(storage), projects: sampleProjects });
}
