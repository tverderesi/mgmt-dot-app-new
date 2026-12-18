import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createFixtureStore } from './fixture-store.ts';
import { createFixtureGraphQL } from './schema.ts';

const alice = { id: 'sample-alice' };
const bob = { id: 'sample-bob' };
const task = { id: 'shared-task', title: 'Sample task', done: false };
const selection = 'projectId revision tasks { id title done }';
const open = `query Open($projectId: ID!) { projectTasks(projectId: $projectId) { ${selection} } }`;
const add = `mutation Add($projectId: ID!, $revision: Int!, $taskId: ID!, $title: String!) {
  addTask(projectId: $projectId, revision: $revision, taskId: $taskId, title: $title) { ${selection} }
}`;
const setDone = `mutation Done($projectId: ID!, $revision: Int!, $taskId: ID!, $done: Boolean!) {
  setTaskDone(projectId: $projectId, revision: $revision, taskId: $taskId, done: $done) { ${selection} }
}`;

function scenario() {
  const store = createFixtureStore([
    { ownerId: alice.id, projectId: 'sample-a', revision: 0, tasks: [task] },
    { ownerId: bob.id, projectId: 'sample-b', revision: 0, tasks: [task] },
  ]);
  return { store, execute: createFixtureGraphQL(store) };
}

async function read(
  execute: ReturnType<typeof createFixtureGraphQL>,
  actor = alice,
  projectId = 'sample-a',
) {
  const result = await execute({
    actor,
    source: open,
    variables: { projectId },
  });
  assert.equal(result.errors, undefined);
  return result.data?.projectTasks;
}

const variables = {
  projectId: 'sample-a',
  revision: 0,
  taskId: 'shared-task',
  done: true,
};
const addVariables = {
  projectId: 'sample-a',
  revision: 0,
  taskId: 'new-task',
  title: '  Review fixture  ',
};

test('an owner can add, check, reread and uncheck a task', async () => {
  const { store, execute } = scenario();
  const created = await execute({
    actor: alice,
    source: add,
    variables: addVariables,
  });
  assert.equal(created.errors, undefined);
  assert.deepEqual(JSON.parse(JSON.stringify(created.data?.addTask)), {
    projectId: 'sample-a',
    revision: 1,
    tasks: [task, { id: 'new-task', title: 'Review fixture', done: false }],
  });
  const checked = await execute({
    actor: alice,
    source: setDone,
    variables: { ...variables, taskId: 'new-task', revision: 1 },
  });
  assert.equal(checked.errors, undefined);
  assert.deepEqual(
    await read(createFixtureGraphQL(store)),
    checked.data?.setTaskDone,
  );
  const unchecked = await execute({
    actor: alice,
    source: setDone,
    variables: { ...variables, taskId: 'new-task', revision: 2, done: false },
  });
  assert.equal(unchecked.errors, undefined);
  assert.deepEqual(JSON.parse(JSON.stringify(await read(execute))), {
    projectId: 'sample-a',
    revision: 3,
    tasks: [task, { id: 'new-task', title: 'Review fixture', done: false }],
  });
});

test('anonymous requests never read; an owner cannot discover or alter another project', async () => {
  const { store } = scenario();
  const reads: string[] = [];
  let commits = 0;
  const execute = createFixtureGraphQL({
    readOwned: (actorId, projectId) => {
      reads.push(actorId);
      return store.readOwned(actorId, projectId);
    },
    commitOwned: (...args) => {
      commits++;
      return store.commitOwned(...args);
    },
  });
  for (const [source, input] of [
    [open, variables],
    [setDone, variables],
    [add, addVariables],
  ] as const) {
    const signedOut = await execute({ actor: null, source, variables: input });
    assert.equal(signedOut.errors?.[0]?.extensions.code, 'UNAUTHENTICATED');
  }
  assert.deepEqual(reads, []);
  for (const [source, input] of [
    [open, variables],
    [setDone, variables],
    [add, addVariables],
  ] as const) {
    const other = await execute({ actor: bob, source, variables: input });
    const missing = await execute({
      actor: bob,
      source,
      variables: { ...input, projectId: 'missing' },
    });
    assert.equal(other.errors?.[0]?.extensions.code, 'NOT_FOUND');
    assert.deepEqual(other.errors, missing.errors);
  }
  assert.equal(commits, 0);
  assert.deepEqual(
    JSON.parse(JSON.stringify(await read(execute, bob, 'sample-b'))).tasks,
    [task],
  );
  assert.deepEqual(JSON.parse(JSON.stringify(await read(execute))).tasks, [
    task,
  ]);
});

test('blank input and duplicate IDs are rejected; a no-op does not advance revision', async () => {
  const { execute } = scenario();
  const before = await read(execute);
  for (const [input, expected] of [
    [{ ...addVariables, title: '  ' }, 'INVALID_INPUT'],
    [{ ...addVariables, title: 'x'.repeat(121) }, 'INVALID_INPUT'],
    [{ ...addVariables, taskId: task.id }, 'CONFLICT'],
  ] as const) {
    const result = await execute({
      actor: alice,
      source: add,
      variables: input,
    });
    assert.equal(result.errors?.[0]?.extensions.code, expected);
  }
  const noop = await execute({
    actor: alice,
    source: setDone,
    variables: { ...variables, done: false },
  });
  assert.equal(noop.errors, undefined);
  assert.deepEqual(noop.data?.setTaskDone, before);
  assert.deepEqual(await read(execute), before);
});

test('two writes at one revision cannot overwrite each other; reread before retrying', async () => {
  const { store } = scenario();
  let arrived = 0;
  let release!: () => void;
  const bothReady = new Promise<void>((resolve) => {
    release = resolve;
  });
  const execute = createFixtureGraphQL({
    readOwned: store.readOwned,
    async commitOwned(...args) {
      if (++arrived === 2) release();
      await bothReady;
      return store.commitOwned(...args);
    },
  });

  const [created, checked] = await Promise.all([
    execute({ actor: alice, source: add, variables: addVariables }),
    execute({ actor: alice, source: setDone, variables }),
  ]);
  const outcomes = [created, checked];
  assert.equal(outcomes.filter(({ errors }) => errors === undefined).length, 1);
  assert.deepEqual(
    outcomes.flatMap(({ errors }) =>
      (errors ?? []).map(({ extensions }) => extensions.code),
    ),
    ['CONFLICT'],
  );

  const winner = await read(execute);
  assert.deepEqual(
    winner,
    created.errors ? checked.data?.setTaskDone : created.data?.addTask,
  );

  const retry = created.errors
    ? await execute({
        actor: alice,
        source: add,
        variables: { ...addVariables, revision: 1 },
      })
    : await execute({
        actor: alice,
        source: setDone,
        variables: { ...variables, revision: 1 },
      });
  assert.equal(retry.errors, undefined);
  assert.deepEqual(JSON.parse(JSON.stringify(await read(execute))), {
    projectId: 'sample-a',
    revision: 2,
    tasks: [
      { ...task, done: true },
      { id: 'new-task', title: 'Review fixture', done: false },
    ],
  });
});

test('storage errors expose a safe error and do not change the saved fixture', async () => {
  const { store } = scenario();
  let fail = true;
  const execute = createFixtureGraphQL({
    readOwned: store.readOwned,
    async commitOwned(...args) {
      if (fail) throw new Error('fixture-only storage detail');
      return store.commitOwned(...args);
    },
  });
  const before = await read(execute);
  const result = await execute({
    actor: alice,
    source: add,
    variables: addVariables,
  });
  assert.equal(result.errors?.[0]?.extensions.code, 'INTERNAL_ERROR');
  assert.equal(result.errors?.[0]?.message, 'Checklist unavailable.');
  assert.deepEqual(await read(execute), before);
  fail = false;
  const retry = await execute({
    actor: alice,
    source: add,
    variables: addVariables,
  });
  assert.equal(retry.errors, undefined);
});

test('rename is revisioned and retains identity, position and completion', async () => {
  const { execute } = scenario();
  const source = `mutation Rename($projectId: ID!, $revision: Int!, $taskId: ID!, $title: String!) {
    renameTask(projectId: $projectId, revision: $revision, taskId: $taskId, title: $title) { ${selection} }
  }`;
  const args = { source, variables: { ...addVariables, taskId: task.id } };
  const denied = await execute({ ...args, actor: bob });
  assert.equal(denied.errors?.[0]?.extensions.code, 'NOT_FOUND');
  const renamed = await execute({ ...args, actor: alice });
  assert.equal(renamed.errors, undefined);
  const fresh = await read(execute);
  assert.deepEqual(JSON.parse(JSON.stringify(fresh)), {
    projectId: 'sample-a', revision: 1,
    tasks: [{ ...task, title: 'Review fixture' }],
  });
  const stale = await execute({ ...args, actor: alice });
  assert.equal(stale.errors?.[0]?.extensions.code, 'CONFLICT');
  assert.deepEqual(await read(execute), fresh);
});
