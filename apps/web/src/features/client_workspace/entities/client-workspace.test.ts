import assert from 'node:assert/strict';
import test from 'node:test';
import { clientWorkspaceFor } from './client-workspace';
import { readClientWorkspace } from '../service';

const catalog = {
  clients: [{ id: 'studio', name: 'Studio' }, { id: 'paper', name: 'Paper' }, { id: 'empty', name: 'Empty' }],
  projects: [
    { id: 'website', name: 'Website', clientId: 'studio', internal: 'not in the view' },
    { id: 'print', name: 'Print', clientId: 'paper' },
    { id: 'catalog', name: 'Catalog', clientId: 'studio' },
  ],
};

test('returns only the selected client’s projects, in catalog order', () => {
  assert.deepEqual(clientWorkspaceFor(catalog, 'studio'), {
    client: { id: 'studio', name: 'Studio' },
    projects: [{ id: 'website', name: 'Website' }, { id: 'catalog', name: 'Catalog' }],
  });
});

test('distinguishes a known client with zero projects from an unknown client and a malformed catalog', () => {
  assert.deepEqual(clientWorkspaceFor(catalog, 'empty')?.projects, []);
  assert.equal(clientWorkspaceFor(catalog, 'unknown'), null);
  assert.throws(() => clientWorkspaceFor({ ...catalog, clients: [] }, 'unknown'), /relationships/);
});

test('service never falls back to another client and honors cancellation', async () => {
  const controller = new AbortController();
  assert.equal(await readClientWorkspace('unknown', controller.signal), null);
  assert.deepEqual((await readClientWorkspace('paper', controller.signal))?.projects.map(({ id }) => id), ['archive']);
  controller.abort();
  await assert.rejects(readClientWorkspace('studio', controller.signal), { name: 'AbortError' });
});
