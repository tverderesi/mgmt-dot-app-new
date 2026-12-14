import assert from 'node:assert/strict';
import test from 'node:test';
import { projectProgress } from './entities/project';
import { loadProject, saveProjectTask } from './service';

function memory() {
  const records = new Map<string, string>();
  return { getItem: (key: string) => records.get(key) ?? null, setItem: (key: string, value: string) => { records.set(key, value); } };
}

test('opens a known project and keeps completed progress local to that project across reads', () => {
  const storage = memory();
  assert.equal(loadProject('unknown', storage), null);
  const before = loadProject('archive', storage);
  const added = saveProjectTask('website', { type: 'add', id: 'new', title: '  Review draft  ' }, storage);
  assert.equal(added.tasks.at(-1)?.title, 'Review draft');
  const completed = saveProjectTask('website', { type: 'set-done', id: 'new', done: true }, storage);
  assert.deepEqual(projectProgress(completed.tasks), { completed: 2, total: 4, percent: 50 });
  assert.deepEqual(loadProject('website', storage), completed);
  assert.deepEqual(loadProject('archive', storage), before);
  assert.equal(saveProjectTask('website', { type: 'set-done', id: 'new', done: false }, storage).tasks.at(-1)?.done, false);
});

test('refuses blank and duplicate tasks, missing projects, and failed writes', () => {
  const storage = memory();
  const before = loadProject('website', storage);
  for (const change of [{ type: 'add', id: 'new', title: '  ' }, { type: 'add', id: 'seed-0', title: 'Duplicate' }] as const) {
    assert.throws(() => saveProjectTask('website', change, storage));
  }
  assert.throws(() => saveProjectTask('missing', { type: 'set-done', id: 'seed-0', done: false }, storage));
  assert.throws(() => saveProjectTask('website', { type: 'set-done', id: 'seed-0', done: false }, { ...storage, setItem: () => { throw new Error('Unavailable'); } }));
  assert.deepEqual(loadProject('website', storage), before);
});

test('corrupt local data falls back to the validated sample', () => {
  const normal = loadProject('website', memory());
  const corrupted = loadProject('website', { ...memory(), getItem: () => '{"unrelated":true}' });
  assert.deepEqual(corrupted, normal);
});

test('renames the selected task without changing its identity, status, order or scope', () => {
  const storage = memory();
  const before = loadProject('website', storage)!;
  const other = loadProject('archive', storage);
  const selected = before.tasks[0];
  assert.ok(selected);
  const expected = [{ ...selected, title: 'Revisão do projeto' }, ...before.tasks.slice(1)];

  const saved = saveProjectTask('website', { type: 'rename', id: selected.id, title: '  Revisão do projeto  ' }, storage);
  assert.deepEqual(saved.tasks, expected);
  assert.deepEqual(loadProject('website', storage)?.tasks, expected);
  assert.deepEqual(projectProgress(saved.tasks), projectProgress(before.tasks));
  assert.deepEqual(loadProject('archive', storage), other);
});

test('leaves stored project tasks intact after invalid, stale or failed renames', () => {
  const storage = memory();
  const before = saveProjectTask('website', { type: 'add', id: 'local', title: 'Local draft' }, storage);
  assert.throws(() => saveProjectTask('website', { type: 'rename', id: 'local', title: '  ' }, storage));
  assert.throws(() => saveProjectTask('website', { type: 'rename', id: 'local', title: 'a'.repeat(121) }, storage));
  assert.throws(() => saveProjectTask('website', { type: 'rename', id: 'stale', title: 'Replacement' }, storage));
  assert.throws(() => saveProjectTask('website', { type: 'rename', id: 'local', title: 'Replacement' }, {
    ...storage, setItem: () => { throw new Error('Unavailable'); },
  }));
  assert.deepEqual(loadProject('website', storage), before);
});
