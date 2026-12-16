import {
  applyChange,
  TaskError,
  type ProjectTasks,
  type TaskChange,
} from './task.ts';

export type Actor = Readonly<{ id: string }>;

export interface ChecklistStore {
  readOwned(actorId: string, projectId: string): Promise<ProjectTasks | null>;
  commitOwned(
    actorId: string,
    expectedRevision: number,
    next: ProjectTasks,
  ): Promise<boolean>;
}

function validId(value: string): boolean {
  return /^[a-z0-9_-]{1,80}$/i.test(value);
}

export function createChecklist(store: ChecklistStore) {
  async function open(actor: Actor, projectId: string) {
    if (!validId(projectId)) throw new TaskError('INVALID_INPUT');
    const project = await store.readOwned(actor.id, projectId);
    if (!project) throw new TaskError('NOT_FOUND');
    return project;
  }

  return {
    open,
    async change(
      actor: Actor,
      projectId: string,
      revision: number,
      change: TaskChange,
    ) {
      const project = await open(actor, projectId);
      if (
        !validId(change.taskId) ||
        !Number.isSafeInteger(revision) ||
        revision < 0
      ) {
        throw new TaskError('INVALID_INPUT');
      }
      if (project.revision !== revision) throw new TaskError('CONFLICT');
      const tasks = applyChange(project, change);
      if (tasks === project.tasks) return project;
      if (revision >= 2_147_483_647) throw new TaskError('CONFLICT');
      const next = { projectId, revision: revision + 1, tasks };
      if (!(await store.commitOwned(actor.id, revision, next))) {
        throw new TaskError('CONFLICT');
      }
      return next;
    },
  };
}
