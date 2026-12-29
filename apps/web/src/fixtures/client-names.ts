import { z } from 'zod';
import { sampleClients } from './project-catalog';

export const CLIENT_NAME_LIMIT = 120;
export const clientNameSchema = z.string().trim().min(1).max(CLIENT_NAME_LIMIT);

export type ClientNameStorage = Pick<Storage, 'getItem' | 'setItem'>;
const keyFor = (id: string) => `mgmt.app.sample.v1.client-name.${id}`;

export const browserClientNameStorage: ClientNameStorage = {
  getItem: (key) => localStorage.getItem(key),
  setItem: (key, value) => localStorage.setItem(key, value),
};

/** Read only names for known fictional client IDs; invalid or unavailable storage uses the seed. */
export function readSampleClients(storage: Pick<ClientNameStorage, 'getItem'>) {
  return sampleClients.map((client) => {
    try {
      const raw = storage.getItem(keyFor(client.id));
      const saved = clientNameSchema.safeParse(raw === null ? null : JSON.parse(raw));
      if (saved.success) return { ...client, name: saved.data };
    } catch {
      // Read-only fallback if browser storage is unavailable.
    }
    return { ...client };
  });
}

/** A single local key is written; unknown IDs and invalid names cannot create a record. */
export function renameSampleClient(id: string, value: string, storage: ClientNameStorage) {
  const client = sampleClients.find((entry) => entry.id === id);
  if (!client) throw new Error('Unknown client');
  const name = clientNameSchema.parse(value);
  storage.setItem(keyFor(client.id), JSON.stringify(name));
  return { ...client, name };
}
