# Dashboard

| Entry | State owner | Invariant | Evidence |
| --- | --- | --- | --- |
| Dashboard / | TanStack Query, mounted by DashboardProvider | Only validated fixture data reaches React; all projects point to an existing client | Entity contract test and Chromium fixture smoke |

On mount the query is pending; a validated response displays projects and clients
or their empty state. A rejected response displays a retry button and never
renders invalid data. The query cancels reads when disposed; context exposes the
query, it does not maintain a separate copy. The service never calls a server.

The archived application supplies the original stone palette and dark default;
this slice restores the project/client card collections, not archived login,
edit, pagination or individual detail routes. No preview or data migration.
