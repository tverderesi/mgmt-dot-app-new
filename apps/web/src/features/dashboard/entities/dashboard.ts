import { z } from 'zod';

const client = z.object({ id: z.string().min(1), name: z.string().min(1) });
const project = client.extend({ clientId: z.string().min(1), progress: z.number().int().min(0).max(100) });

export const dashboardSchema = z.object({ clients: z.array(client), projects: z.array(project) }).refine(
  ({ clients, projects }) => {
    const clientIds = new Set(clients.map(({ id }) => id));
    return clientIds.size === clients.length &&
      new Set(projects.map(({ id }) => id)).size === projects.length &&
      projects.every(({ clientId }) => clientIds.has(clientId));
  },
  'Dashboard relationships must use unique IDs and reference an existing client',
);

export type Dashboard = z.infer<typeof dashboardSchema>;
