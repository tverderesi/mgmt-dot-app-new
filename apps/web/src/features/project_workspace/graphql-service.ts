import { z } from 'zod';
import { sampleProjects } from '../../fixtures/project-catalog';
import { browserClientNameStorage, readSampleClients } from '../../fixtures/client-names';
import { projectSchema, tasksSchema, type Change, type Project } from './entities/project';

const revisionedTasks = z.object({
  projectId: z.string(), revision: z.number().int().nonnegative(), tasks: tasksSchema,
});
const envelope = z.object({
  data: z.record(z.string(), z.unknown()).nullish(),
  errors: z.array(z.object({ extensions: z.object({ code: z.string().optional() }).optional() })).optional(),
});
const selection = 'projectId revision tasks { id title done }';
const path = '/__fixture/project-tasks';
type FixtureProject = Project & { revision: number };

export class FixtureTaskConflict extends Error {}

async function request(field: string, query: string, variables: object, projectId: string) {
  const response = await fetch(path, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    credentials: 'omit', cache: 'no-store',
    body: JSON.stringify({ query, variables }),
  });
  if (!response.ok) throw new Error('Checklist request failed');
  const result = envelope.parse(await response.json());
  if (result.errors?.length) {
    const code = result.errors[0]?.extensions?.code;
    if (code === 'CONFLICT') throw new FixtureTaskConflict();
    if (field === 'projectTasks' && code === 'NOT_FOUND') return null;
    throw new Error('Checklist operation failed');
  }
  const checklist = revisionedTasks.parse(result.data?.[field]);
  if (checklist.projectId !== projectId) throw new Error('Unexpected project in checklist');
  return checklist;
}

export async function loadFixtureProject(id: string): Promise<FixtureProject | null> {
  const project = sampleProjects.find((entry) => entry.id === id);
  if (!project) return null;
  const checklist = await request('projectTasks',
    `query Open($projectId: ID!) { projectTasks(projectId: $projectId) { ${selection} } }`, { projectId: id }, id);
  if (!checklist) return null;
  const client = readSampleClients(browserClientNameStorage).find((entry) => entry.id === project.clientId)?.name;
  return { ...projectSchema.parse({ ...project, client, tasks: checklist.tasks }), revision: checklist.revision };
}

export async function saveFixtureTask(project: FixtureProject, change: Change): Promise<FixtureProject> {
  const toggle = change.type === 'set-done';
  const field = change.type === 'add' ? 'addTask' : toggle ? 'setTaskDone' : 'renameTask';
  const argument = toggle ? 'done' : 'title';
  const value = toggle ? change.done : change.title;
  const result = await request(field,
    `mutation Save($projectId: ID!, $revision: Int!, $taskId: ID!, $${argument}: ${toggle ? 'Boolean' : 'String'}!) {
      ${field}(projectId: $projectId, revision: $revision, taskId: $taskId, ${argument}: $${argument}) { ${selection} }
    }`, { projectId: project.id, revision: project.revision, taskId: change.id, [argument]: value }, project.id);
  if (!result) throw new Error('Checklist returned no result');
  return { ...project, tasks: result.tasks, revision: result.revision };
}
