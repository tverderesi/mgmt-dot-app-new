# mgmt.app reboot roadmap

The reboot is a single-user project manager for organizing clients, projects
and tasks. This repository currently ships shared ESLint/TypeScript packages
and their CI, plus a fixture-only dashboard and project workspace. There is no deployed GraphQL server. The archived
[original application](https://github.com/tverderesi/project-mgmt-app/tree/552fc6d5ffb37550403ecf213feffcdc4e568270)
is the behavior and design reference, not a deployment target.
[Task List #1](https://github.com/tverderesi/mgmt-dot-app-new/issues/1) tracks the project.

## What stays

- Preserve the original bespoke theme in both appearances: [CSS tokens](https://github.com/tverderesi/project-mgmt-app/blob/552fc6d5ffb37550403ecf213feffcdc4e568270/apps/client/src/index.css), [Tailwind mappings](https://github.com/tverderesi/project-mgmt-app/blob/552fc6d5ffb37550403ecf213feffcdc4e568270/apps/client/tailwind.config.js), and [appearance provider](https://github.com/tverderesi/project-mgmt-app/blob/552fc6d5ffb37550403ecf213feffcdc4e568270/apps/client/src/components/ui/ThemeProvider.tsx).
  Capture dashboard, project detail and narrow-screen reference states before styling the port.
- Use free, MIT-licensed Panelo components selectively where they fit: sidebar
  grouping, compact table toolbars and a project details panel. Adapt structure
  to existing tokens and shadcn conventions. Keep upstream notices. No
  wholesale dashboard template, theme replacement, AI SDK, or paid components.
- Follow the [frontend architecture](https://github.com/tverderesi/arch_docs/blob/main/frontend-architecture.md)
  and [backend architecture](https://github.com/tverderesi/arch_docs/blob/main/backend-architecture.md).
  Shared visual primitives sit outside features. Feature pages compose validated
  entities, stateless services, hooks, context and UI. On the server, keep
  GraphQL delivery and persistence outside domain rules and use cases.
  New interface strings ship in English, Brazilian Portuguese and Spanish.
- Keep the existing npm workspace and lockfile until tested evidence warrants a
  separate tooling change. Do not touch the archived repo, live data or hosting.

## Sequence and acceptance

| Milestone | First observable result | Evidence before calling it done |
| --- | --- | --- |
| Theme and read-only dashboard | A fixture-only dashboard renders clients and projects with original light/dark tokens and the same information hierarchy. | Exact theme values compared to reference; desktop/mobile screenshots; keyboard and empty/loading/error checks; lint, build and a browser smoke. |
| Client → project → task vertical slice | From a client, open a project, add a task, change its status, and refresh without losing it. | Zod validation at the service boundary; GraphQL contract and isolated persistence tests; verify invalid writes, another owner's access denial, and refresh. |
| Core productivity | Search/filter, project details, edit tasks and clients, and useful archive/empty states; evaluate Panelo table and details primitives here. | Sorting/filtering, keyboard focus and recovery after failure; preserved theme and three-language checks; no accidental destructive action. |
| Real-account readiness | Verified sign-in and private single-user workspace, with clear legacy-data decision. | Disposable identity and storage rehearsal, denied paths, backup/rollback. Actual account/data access or production rollout needs separate approval. |

The [dashboard](apps/web/src/features/dashboard/README.md) and
[project workspace](apps/web/src/features/project_workspace/README.md) restore the
original pattern, logo, rosé-gold palette, project/client collections and a
local task checklist with title editing. The [client workspace](apps/web/src/features/client_workspace/README.md)
links each sample client to just their own projects and the existing checklist.
Sample client name editing is saved in the browser only and appears across the dashboard and project detail. Task notes, search/filter, other client fields, and durable client persistence are still open. The archived components are the visual reference; port
standalone presentation where possible before replacing its old data wiring.
Keep the full milestones open: further archived screens, visual parity, and
isolated GraphQL persistence still need verification.

An [isolated GraphQL task fixture](packages/task-graphql-fixture/README.md) now
verifies add, check/uncheck, reread, owner denial and stale writes. The browser
still uses its local store in production. An opt-in loopback rehearsal runs
that same UI against the GraphQL fixture for add, rename, check/uncheck and
reload. Durable persistence and real identity are still open.
