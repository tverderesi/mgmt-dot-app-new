import { sampleClients, sampleProjects } from '../../fixtures/project-catalog';
import { clientWorkspaceFor } from './entities/client-workspace';

export async function readClientWorkspace(clientId: string, signal: AbortSignal) {
  signal.throwIfAborted();
  return clientWorkspaceFor({ clients: sampleClients, projects: sampleProjects }, clientId);
}
