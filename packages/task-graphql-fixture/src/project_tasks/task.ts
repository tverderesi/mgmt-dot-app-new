export type Task = Readonly<{ id: string; title: string; done: boolean }>;
export type ProjectTasks = Readonly<{
  projectId: string;
  revision: number;
  tasks: readonly Task[];
}>;
export type TaskChange =
  | { type: 'add'; taskId: string; title: string }
  | { type: 'set-done'; taskId: string; done: boolean };

export type TaskErrorCode = 'NOT_FOUND' | 'INVALID_INPUT' | 'CONFLICT';

export class TaskError extends Error {
  readonly code: TaskErrorCode;

  constructor(code: TaskErrorCode) {
    super(code);
    this.code = code;
  }
}

export function applyChange(
  project: ProjectTasks,
  change: TaskChange,
): readonly Task[] {
  const task = project.tasks.find(({ id }) => id === change.taskId);
  if (change.type === 'add') {
    const title = change.title.trim();
    if (
      title.length === 0 ||
      title.length > 120 ||
      project.tasks.length >= 100
    ) {
      throw new TaskError('INVALID_INPUT');
    }
    if (task) throw new TaskError('CONFLICT');
    return [...project.tasks, { id: change.taskId, title, done: false }];
  }
  if (!task) throw new TaskError('NOT_FOUND');
  if (task.done === change.done) return project.tasks;
  return project.tasks.map((entry) =>
    entry.id === change.taskId ? { ...entry, done: change.done } : entry,
  );
}
