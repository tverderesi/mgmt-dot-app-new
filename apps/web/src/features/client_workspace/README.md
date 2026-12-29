# Sample client workspace

| Entry | State owner | Invariant | Observable result |
| --- | --- | --- | --- |
| Dashboard → Open client → Open project | TanStack Query, keyed by exact client ID | A client lists only projects paired to that ID, in fixture order | Reload and browser Back return to the same client; the project route is unchanged |
| Client workspace → Rename client → Save | Feature mutation; browser-local name key for the exact fictional client ID | Trimmed nonblank name (max 120); no change to client IDs, projects, tasks, or any other record | Dashboard client card, project subtitle, and detail banner reflect the name after save and reload |
| Client workspace → Cancel / failed save | Editor draft; mutation result | Cancel leaves storage intact; failed writes remain retryable without an optimistic heading change | Escape restores edit-button focus; write failure displays localized error and retains draft |
| Direct link to a missing client | Query returns an explicit not-found result | A missing client never substitutes another record | Localized not-found with a link back to the dashboard |

The service checks cancellation and validates the shared fictional catalog.
The entity projects only the names and IDs required by this view. Loading
resolves to a populated client, an empty client, not-found, or a retryable error.
An empty project list is a successful read. Editing writes only the selected fictional
client’s browser-local name, using its fixed ID and a separate storage key from task
checklists. Invalid or unavailable storage falls back to the seed name; failed writes
leave the visible name and draft intact. No request or identity is sent to a server.
Fixture scoping is not authorization.

The archived dashboard's **View Client** affordance is the reference; the page
composes Mgmt.app's existing collection cards, workspace banner, action palette,
logo and pattern. The archive's Relay bindings and contact fields are not
copied. Additional client fields, creation/deletion, real account data and server persistence remain out of scope.

Verify with `npm run test --workspace @repo/web`. After building the workspace,
serve it with `npm exec --workspace @repo/web -- vite preview --host 127.0.0.1`
and run `python tests/browser/client_workspace.py` using Playwright Chromium.
