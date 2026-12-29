import assert from 'node:assert/strict';
import test from 'node:test';
import { clientWorkspaceFor } from './client-workspace';
import { readClientWorkspace, saveClientName } from '../service';
import { CLIENT_NAME_LIMIT } from '../../../fixtures/client-names';
import { readDashboard } from '../../dashboard/service';
import { loadProject, saveProjectTask } from '../../project_workspace/service';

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

function memory() {
  const records = new Map<string, string>();
  return { records, getItem: (key: string) => records.get(key) ?? null,
    setItem: (key: string, value: string) => { records.set(key, value); } };
}

test('renames only the chosen fictional client and projects retain identity, scope and task data', async () => {
  const storage = memory();
  const signal = new AbortController().signal;
  const before = await readClientWorkspace('studio', signal, storage);
  const other = await readClientWorkspace('paper', signal, storage);
  const savedTasks = saveProjectTask('website', { type: 'add', id: 'custom', title: 'Local checklist item' }, storage).tasks;
  const taskData = new Map(storage.records);
  const renamed = saveClientName('studio', '  Atelier São Paulo  ', storage);
  assert.deepEqual(renamed, { ...before, client: { id: 'studio', name: 'Atelier São Paulo' } });
  assert.deepEqual(await readClientWorkspace('studio', signal, storage), renamed);
  assert.deepEqual(await readClientWorkspace('paper', signal, storage), other);
  const dashboard = await readDashboard(signal, storage);
  assert.deepEqual(dashboard.clients, [renamed.client, other?.client]);
  assert.deepEqual(dashboard.projects.map(({ id, clientId }) => ({ id, clientId })), [
    { id: 'website', clientId: 'studio' }, { id: 'archive', clientId: 'paper' },
  ]);
  const project = loadProject('website', storage);
  assert.equal(project?.client, 'Atelier São Paulo');
  assert.deepEqual(project?.tasks, savedTasks);
  for (const [key, value] of taskData) assert.equal(storage.records.get(key), value);
  assert.equal(storage.records.size, taskData.size + 1);
});

test('invalid names, unknown clients and failed writes never alter an existing name or other client', async () => {
  const storage = memory();
  const signal = new AbortController().signal;
  saveClientName('studio', 'Local studio', storage);
  const snapshot = new Map(storage.records);
  for (const value of ['  ', 'x'.repeat(CLIENT_NAME_LIMIT + 1)]) {
    assert.throws(() => saveClientName('studio', value, storage));
  }
  assert.throws(() => saveClientName('missing', 'New client', storage), /Unknown client/);
  assert.throws(() => saveClientName('studio', 'Retry', { ...storage, setItem: () => { throw new Error('Denied'); } }), /Denied/);
  assert.deepEqual(storage.records, snapshot);
  assert.equal((await readClientWorkspace('studio', signal, storage))?.client.name, 'Local studio');
  assert.equal((await readClientWorkspace('paper', signal, storage))?.client.name, 'Paper House');
  assert.equal(saveClientName('studio', 'Retried', storage).client.name, 'Retried');
});

test('malformed or unavailable name storage falls back to the seeds for known clients only', async () => {
  const storage = memory();
  const signal = new AbortController().signal;
  saveClientName('studio', 'Saved', storage);
  const key = [...storage.records.keys()][0]!;
  for (const raw of ['{', JSON.stringify({ name: 'Wrong shape' }), JSON.stringify('  '), JSON.stringify('x'.repeat(CLIENT_NAME_LIMIT + 1))]) {
    storage.records.set(key, raw);
    assert.equal((await readClientWorkspace('studio', signal, storage))?.client.name, 'Northline Studio');
  }
  const unavailable = { ...storage, getItem: () => { throw new Error('Denied'); } };
  assert.equal((await readDashboard(signal, unavailable)).clients[0]?.name, 'Northline Studio');
  assert.equal(await readClientWorkspace('missing', signal, unavailable), null);
});
