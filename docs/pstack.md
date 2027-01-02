# mgmt.app verification stack (PStack)

Use the [portfolio PStack convention](https://github.com/tverderesi/arch_docs/blob/main/verification-pstack.md) with the repository's actual [roadmap](../ROADMAP.md). The reboot is a fixture-only dashboard and workspace, not the archived app or deployed GraphQL service. Feature-level README contracts own implementation details; this map connects actual entry points to the verification gates.

| Entry | State owner | Invariant / observable outcome | Evidence |
| --- | --- | --- | --- |
| Dashboard `/` and client/project collections | Validated fixture catalog and TanStack Query | Known clients and projects link correctly; invalid or missing entities never become unrelated records. | [Dashboard contract](../apps/web/src/features/dashboard/README.md), catalog tests and built client/project browser journeys. |
| Client `/?client=studio` | Browser-local name keyed by client ID, editor draft and cache | Trimmed rename updates only that client, persists on reload and appears in dashboard/project; cancel/failure leaves prior value intact. | [Client contract](../apps/web/src/features/client_workspace/README.md), entity/service tests, keyboard focus, three locales and storage denial in `client_workspace.py`. |
| Project `/?project=website` | Browser-local task store scoped by exact project ID, draft and query cache | Add/check/uncheck/rename update derived progress, preserve ID/order/status on rename; invalid/failed writes and cancel don't change saved tasks. | [Project contract](../apps/web/src/features/project_workspace/README.md), service tests and `project_workspace.py` against the built app, two independent browser contexts, corrupt storage and local-only request allowlist. |
| Opt-in GraphQL project rehearsal, not production | Verified fixture actor, revisioned in-memory checklist | Stale and cross-owner writes denied; explicit refresh does not automatically replay writes; accepted edits appear on a new request. | [GraphQL contract](../packages/task-graphql-fixture/README.md), schema tests and `graph_ql_rehearsal.py` real loopback HTTP/browser journey. |
| Appearance, localization and shared tooling | Original theme tokens, locale catalog, reusable config packages | Light/dark and three-language navigation work in tested layouts; config fixtures validate actual consumers. | Theme/catalog tests, client browser at 360/390/1200 widths; config fixture suite. |

## Reproduce

Use Node 24 and the repository's npm 10.4.0 lockfile. The existing [CI](../.github/workflows/shared-configs.yml) runs exactly:

```sh
npx --yes npm@10.4.0 ci --ignore-scripts --no-audit --no-fund
node --test tests/shared-configs/configs.test.mts
npm run lint --workspace @repo/web
npm run test --workspace @repo/web
npm run build --workspace @repo/web
npm run typecheck --workspace @repo/task-graphql-fixture
npm run test --workspace @repo/task-graphql-fixture
```

For actual browser checks, install Python Playwright and a supported Chromium. If using a separately installed browser, set `PLAYWRIGHT_CHROMIUM_EXECUTABLE`. Run these from the root against disposable loopback servers, not the deployed site:

```sh
# terminal 1 (built production-style sample, no GraphQL)
npm exec --workspace @repo/web -- vite preview --host 127.0.0.1 --port 4173 --strictPort
# terminal 2
python3 tests/browser/client_workspace.py
python3 tests/browser/project_workspace.py
# stop terminal 1; start a fresh opt-in rehearsal server
npm exec --workspace @repo/web -- vite --mode graphql-fixture --config vite.graphql-fixture.config.mjs --port 5173
# another terminal
python3 tests/browser/graph_ql_rehearsal.py
```

The browsers use fictional records and fresh contexts, not real accounts. The two normal-app checks exercise reload and client/project scoping; the GraphQL rehearsal exercises actual same-origin HTTP, stale revision recovery and a fixed fictional owner. The existing Actions job runs unit/contract/build gates, not these Python browser scripts. Record the exact head, checks run and the limitations; don't change CI or the deployment merely to make a check pass.

## Limits that must remain visible

Production-style sample storage is browser-local, not authentication, cross-device sync, durable server data, or a concurrent-writer protocol. Corrupt storage renders the original seed data; it is not account recovery. The GraphQL fixture commits only in process memory; losing a successful response and real-account recovery/auth/persistence have not been demonstrated. No destructive edits to the old repository, live client data, deployment configuration, or externally hosted test fixture are authorized by this contract.
