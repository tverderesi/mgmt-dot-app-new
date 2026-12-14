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
