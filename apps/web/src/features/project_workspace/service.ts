import { sampleProjects } from '../../fixtures/project-catalog';
import { readSampleClients } from '../../fixtures/client-names';
import { projectSchema, tasksSchema, updateTasks, type Change } from './entities/project';

type TaskStorage = Pick<Storage, 'getItem' | 'setItem'>;

const keyFor = (id: string) => `mgmt.app.sample.v1.tasks.${id}`;

export function loadProject(id: string, storage: TaskStorage) {
  const project = sampleProjects.find((record) => record.id === id);
  if (!project) return null;

  const client = readSampleClients(storage).find((record) => record.id === project.clientId)?.name;
  const initial = project.jobs.map((title, index) => ({ id: `seed-${index}`, title, done: index === 0 }));
  let saved = null;
  try {
    const raw = storage.getItem(keyFor(id));
    if (raw) {
      const result = tasksSchema.safeParse(JSON.parse(raw));
      if (result.success) saved = result.data;
    }
  } catch {
    // Storage may be forbidden or corrupted; show the unmodified sample.
  }
  return projectSchema.parse({ ...project, client, tasks: saved ?? initial });
}

export function saveProjectTask(id: string, change: Change, storage: TaskStorage) {
  const project = loadProject(id, storage);
  if (!project) throw new Error('Unknown project');
  const tasks = updateTasks(project.tasks, change);
  storage.setItem(keyFor(id), JSON.stringify(tasks));
  return { ...project, tasks };
}
