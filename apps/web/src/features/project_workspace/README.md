# Sample project workspace

| Entry | State owner | Outcome |
| --- | --- | --- |
| Dashboard → Open project; reload or direct /?project=website | TanStack Query plus the local fixture storage adapter | Project client and description, checklist, and derived progress |

Reading → ready (or not found). In ready state, adding a trimmed title or checking a
task validates the change, writes a bounded list scoped to this project, then updates
the query cache. A failed write leaves cached state and input unchanged and exposes a
localized error. A successful check can be reversed by unchecking it. Tasks survive a
reload in the same browser, not cross-device or in an account. Replacing malformed
local data with defaults does not touch other projects. The title limit is 120 and
each fixture project holds at most 100 tasks. No server, legacy account, or remote
write is involved.

The [archived app](https://github.com/tverderesi/project-mgmt-app/tree/552fc6d5ffb37550403ecf213feffcdc4e568270/apps/client)
is the visual source: exact `public/pattern.svg` and `public/logo.svg`, rosé-gold
Tailwind values and button variant, and outlined badge/grouped row treatment from
`features/project/projectTasks`. The new views use their own Zod entities, service,
hooks, and Context in place of Relay. Full legacy navigation, editable project and
client records, task notes and backend persistence remain follow-up work.

## Rename a task

Open a project and choose **Rename** beside the task. The selected title is
focused for editing. Enter submits a changed, nonblank title; Escape or Cancel
discards it. After save or cancel, focus returns to the same row's Rename
button. While writing, the editor prevents a second mutation. A failed write
keeps the draft and the original task visible for retry.

The validated `rename` change preserves the task ID, status, position and
derived project progress. This writes only to the same browser-local sample
project. It does not add a server or sync capability.

Verify the built local checklist with `python3 tests/browser/project_workspace.py`
against the loopback preview after `npm run build --workspace @repo/web`. This
checks failed add/rename recovery, cancel, identity and progress, reload, and
separate project/browser contexts; see the [PStack map](../../../../../docs/pstack.md).

## Rehearse the workspace against GraphQL

Run `npm exec --workspace @repo/web -- vite --mode graphql-fixture --config vite.graphql-fixture.config.mjs`
and open `http://127.0.0.1:5173/?project=website`. The standard development
command and production build still use browser-local state. This opt-in,
loopback-only server uses a fictional actor fixed by the server. The second
sample project is deliberately owned by a different fixture actor.

| Entry | State owner | Invariant | Observable result |
| --- | --- | --- | --- |
| Project workspace → add, rename, or complete → reload | Revisioned GraphQL checklist, in memory until server stops | Use the displayed revision; no optimistic change or automatic mutation replay | A new browser context sees the saved edit; no task localStorage writes |
| Stale write → refresh checklist → decide whether to retry | Query cache holds the last accepted revision; editor retains unsaved text | Stale write changes nothing; refresh alone cannot send another write | Other client's edit becomes visible, and a draft can be submitted explicitly |
| Open another owner's sample | Checklist use case | Client can't supply the actor | Same not-found state as an unknown project |

This does not test durable persistence, production authentication, or recovery
after a successful commit whose HTTP response is lost. Check the latest
checklist before repeating a write with an unknown result.

With Python Playwright and Chromium installed, run
`python tests/browser/graph_ql_rehearsal.py` from the workspace root against a
fresh rehearsal server. The script uses only loopback and fictional data.
