# Sample task GraphQL contract

This private workspace is an executable fixture for the archived app's project
checklist. CI uses fictional owners, projects and tasks. Package tests run without a port. The [optional browser rehearsal](../../apps/web/src/features/project_workspace/README.md) uses a separate loopback Vite configuration. The production web app still uses browser-local storage. This package does not connect to a database or identity provider.

| Entry point | State owner | Invariant | Observable outcome |
| --- | --- | --- | --- |
| GraphQL query → task mutation → new query | Checklist use case and revisioned fixture store | The verified actor owns the project; at most one write succeeds at any revision | A new request sees the added or checked task; another owner sees no project data |

The caller supplies a verified actor as execution context, never as a query
argument. Tests build those principals explicitly; there is no sign-in
implementation here. Delivery validates GraphQL inputs and maps failures.
The application scopes reads to the actor and owns write preconditions; the
domain validates task changes. The adapter checks owner and revision together
before replacing the fixture snapshot.

| State | Event | Effect |
| --- | --- | --- |
| Checklist at revision N | Owner adds a unique task, renames it, or changes completion, with revision N | Commit once at N+1 |
| Checklist at revision N | Owner submits its already-saved completion state at N | Return current checklist without a write |
| Checklist at any revision | Missing actor, missing/foreign project, invalid input, stale revision or duplicate task ID | Stable GraphQL error; no change |
| Result unknown | Reread with the same verified actor | Check the task ID and revision before deciding whether a retry is needed; never replay automatically |

`schema.test.ts` exercises the full GraphQL query/mutation entry points,
cross-owner denial including matching task IDs, fresh reads after writes,
competing writes, and retry after an injected storage failure. “Fresh read”
means a new GraphQL request against the same in-memory fixture, not persistence
across process restarts. The browser rehearsal exercises an HTTP boundary against the same fixture. Durable storage and a deployed service remain separate roadmap steps.

```sh
npm run typecheck --workspace @repo/task-graphql-fixture
npm run test --workspace @repo/task-graphql-fixture
```
