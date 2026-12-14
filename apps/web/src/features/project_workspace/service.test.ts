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
