# mgmt.app reboot agent guide

- This is the reboot, not the archived original repository. The [README](README.md) describes the project and planned direction; confirm current app folders and actual scripts before treating old plans as shipped behavior.
- Use the root npm/Turbo workspace and lockfile. The pinned npm release and supported Node range are in `package.json`. Root checks on this baseline are `npm run lint` and `npm run build`; run only CI/test scripts present in the workspace being edited rather than inventing a test target.
- Apply the [frontend guide](https://github.com/tverderesi/arch_docs/blob/main/frontend-architecture.md) and [backend guide](https://github.com/tverderesi/arch_docs/blob/main/backend-architecture.md) to new features: separate domain/application decisions from React or GraphQL delivery, preserve API state/cache boundaries, validate inputs, document workflows, and write focused tests. Add translated en, pt-BR, and es labels together when introducing localized UI.
- Use the [PStack evidence map](docs/pstack.md) and existing feature contracts to verify actual entry points, including the loopback browser journeys for changed flows. Distinguish local browser storage, the opt-in in-memory GraphQL fixture, and real accounts.
- Do not connect demo tools to production, migrate data from the old app, or change hosting in an unrelated PR.
