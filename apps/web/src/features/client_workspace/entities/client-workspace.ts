import { sampleCatalogSchema } from '../../../fixtures/catalog-contract';

export function clientWorkspaceFor(payload: unknown, clientId: string) {
  const { clients, projects } = sampleCatalogSchema.parse(payload);
  const client = clients.find(({ id }) => id === clientId);
  if (!client) return null;
  return {
    client,
    projects: projects.filter((project) => project.clientId === client.id)
      .map(({ id, name }) => ({ id, name })),
  };
}
