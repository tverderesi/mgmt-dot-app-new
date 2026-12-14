import assert from 'node:assert/strict';
import test from 'node:test';
import { dashboardSchema } from './dashboard';

test('accepts valid empty results and a project assigned to a visible client', () => {
  assert.equal(dashboardSchema.safeParse({ clients: [], projects: [] }).success, true);
  assert.equal(dashboardSchema.safeParse({ clients: [{ id: 'c', name: 'Client' }], projects: [{ id: 'p', clientId: 'c', name: 'Project' }] }).success, true);
});

test('rejects orphan relationships, duplicate IDs', () => {
  const c = { id: 'c', name: 'Client' };
  const p = { id: 'p', clientId: 'c', name: 'Project' };
  for (const input of [{ clients: [], projects: [p] }, { clients: [c, c], projects: [] }, { clients: [c], projects: [p, p] }]) {
    assert.equal(dashboardSchema.safeParse(input).success, false);
  }
});
