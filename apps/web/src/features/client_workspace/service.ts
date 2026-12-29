import { sampleProjects } from '../../fixtures/project-catalog';
import { browserClientNameStorage, readSampleClients, renameSampleClient, type ClientNameStorage } from '../../fixtures/client-names';
import { clientWorkspaceFor } from './entities/client-workspace';

export async function readClientWorkspace(clientId: string, signal: AbortSignal, storage: ClientNameStorage = browserClientNameStorage) {
  signal.throwIfAborted();
  return clientWorkspaceFor({ clients: readSampleClients(storage), projects: sampleProjects }, clientId);
}

export function saveClientName(clientId: string, name: string, storage: ClientNameStorage = browserClientNameStorage) {
  const workspace = clientWorkspaceFor({ clients: readSampleClients(storage), projects: sampleProjects }, clientId);
  if (!workspace) throw new Error('Unknown client');
  const client = renameSampleClient(clientId, name, storage);
  return { ...workspace, client };
}
