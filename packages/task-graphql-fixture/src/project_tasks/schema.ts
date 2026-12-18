import { buildSchema, graphql, GraphQLError } from 'graphql';
import {
  createChecklist,
  type Actor,
  type ChecklistStore,
} from './checklist.ts';
import { TaskError } from './task.ts';

const schema = buildSchema(`
  type Task { id: ID!, title: String!, done: Boolean! }
  type ProjectTasks { projectId: ID!, revision: Int!, tasks: [Task!]! }
  type Query { projectTasks(projectId: ID!): ProjectTasks }
  type Mutation {
    addTask(projectId: ID!, revision: Int!, taskId: ID!, title: String!): ProjectTasks
    renameTask(projectId: ID!, revision: Int!, taskId: ID!, title: String!): ProjectTasks
    setTaskDone(projectId: ID!, revision: Int!, taskId: ID!, done: Boolean!): ProjectTasks
  }
`);

const publicErrors = {
  NOT_FOUND: 'Project or task not found.',
  INVALID_INPUT: 'Invalid task change.',
  CONFLICT: 'This checklist changed. Read it again before retrying.',
} as const;

type TaskParams = { projectId: string; revision: number; taskId: string };

export function createFixtureGraphQL(store: ChecklistStore) {
  const checklist = createChecklist(store);

  return ({
    actor,
    source,
    variables,
  }: {
    actor: Actor | null;
    source: string;
    variables?: Record<string, unknown>;
  }) => {
    async function run<T>(
      operation: (principal: Actor) => Promise<T>,
    ): Promise<T> {
      if (!actor) {
        throw new GraphQLError('Sign-in required.', {
          extensions: { code: 'UNAUTHENTICATED' },
        });
      }
      try {
        return await operation(actor);
      } catch (error) {
        if (error instanceof TaskError) {
          throw new GraphQLError(publicErrors[error.code], {
            extensions: { code: error.code },
          });
        }
        throw new GraphQLError('Checklist unavailable.', {
          extensions: { code: 'INTERNAL_ERROR' },
        });
      }
    }

    return graphql({
      schema,
      source,
      variableValues: variables,
      rootValue: {
        projectTasks: ({ projectId }: { projectId: string }) =>
          run((principal) => checklist.open(principal, projectId)),
        addTask: ({
          projectId,
          revision,
          taskId,
          title,
        }: TaskParams & { title: string }) =>
          run((principal) =>
            checklist.change(principal, projectId, revision, {
              type: 'add',
              taskId,
              title,
            }),
          ),
        renameTask: ({ projectId, revision, taskId, title }: TaskParams & { title: string }) =>
          run((principal) =>
            checklist.change(principal, projectId, revision, { type: 'rename', taskId, title }),
          ),
        setTaskDone: ({
          projectId,
          revision,
          taskId,
          done,
        }: TaskParams & { done: boolean }) =>
          run((principal) =>
            checklist.change(principal, projectId, revision, {
              type: 'set-done',
              taskId,
              done,
            }),
          ),
      },
    });
  };
}
