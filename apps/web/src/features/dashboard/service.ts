import { dashboardSchema } from './entities/dashboard';

const fixture: unknown = {
  clients: [
    { id: 'studio', name: 'Northline Studio' },
    { id: 'paper', name: 'Paper House' },
  ],
  projects: [
    { id: 'website', name: 'Studio website', clientId: 'studio', progress: 60 },
    { id: 'archive', name: 'Print archive', clientId: 'paper', progress: 25 },
  ],
};

export async function readDashboard(signal: AbortSignal) {
  signal.throwIfAborted();
  return dashboardSchema.parse(fixture);
}
