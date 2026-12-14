import { z } from 'zod';

export const TASK_TITLE_LIMIT = 120;
export const taskTitleSchema = z.string().trim().min(1).max(TASK_TITLE_LIMIT);
export const taskSchema = z.object({ id: z.string().min(1), title: taskTitleSchema, done: z.boolean() });
export const tasksSchema = z.array(taskSchema).max(100).refine(
  (tasks) => new Set(tasks.map(({ id }) => id)).size === tasks.length,
);
export const projectSchema = z.object({
  id: z.string().min(1), name: z.string().min(1), client: z.string().min(1),
  description: z.string().min(1), tasks: tasksSchema,
});
export type Project = z.infer<typeof projectSchema>;
export type Task = z.infer<typeof taskSchema>;
export type Change =
  | { type: 'add' | 'rename'; id: string; title: string }
  | { type: 'set-done'; id: string; done: boolean };

export function updateTasks(tasks: Task[], change: Change): Task[] {
  if (change.type === 'add') {
    return tasksSchema.parse([...tasks, { id: change.id, title: change.title, done: false }]);
  }
  if (!tasks.some(({ id }) => id === change.id)) throw new Error('Unknown task');
  return tasksSchema.parse(tasks.map((task) => {
    if (task.id !== change.id) return task;
    return change.type === 'set-done' ? { ...task, done: change.done } : { ...task, title: change.title };
  }));
}

export function projectProgress(tasks: Task[]) {
  const completed = tasks.filter(({ done }) => done).length;
  const total = tasks.length;
  return { completed, total, percent: total ? Math.round(100 * completed / total) : 0 };
}
