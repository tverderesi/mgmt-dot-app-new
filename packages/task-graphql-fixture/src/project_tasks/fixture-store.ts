import type { ChecklistStore } from './checklist.ts';
import type { ProjectTasks } from './task.ts';

type OwnedProject = ProjectTasks & { ownerId: string };

export function createFixtureStore(
  seed: readonly OwnedProject[],
): ChecklistStore {
  const projects = new Map(
    seed.map((project) => [project.projectId, structuredClone(project)]),
  );

  return {
    async readOwned(actorId, projectId) {
      const project = projects.get(projectId);
      if (!project || project.ownerId !== actorId) return null;
      return structuredClone({
        projectId: project.projectId,
        revision: project.revision,
        tasks: project.tasks,
      });
    },
    async commitOwned(actorId, expectedRevision, next) {
      const previous = projects.get(next.projectId);
      if (
        previous?.ownerId !== actorId ||
        previous.revision !== expectedRevision
      ) {
        return false;
      }
      // Ownership, revision check and replacement happen without an await in between.
      projects.set(
        next.projectId,
        structuredClone({ ...next, ownerId: actorId }),
      );
      return true;
    },
  };
}
