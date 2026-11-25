# @saleor/e2e-saleor

A local Saleor for app e2e suites. Each suite gets its own instance, started in seconds from a
migrated database snapshot, so suites run side by side and every run starts from a fresh
database. Seeding stays with each suite.

## Using it

```ts
import { saleorClient, saleorStack } from "@saleor/e2e-saleor";

import { ports } from "./env"; // the suite's own host ports, see "Ports" below

export const saleor = saleorStack({
  project: "my-app-e2e",
  ports,
  profiles: ["dynamodb"], // and/or "dashboard"
  composeFiles: [path.join(process.cwd(), "e2e/extra-compose.yml")], // optional
});

// suite setup
await saleor.start();
const { gql, adminToken } = saleorClient(saleor.apiUrl);
saleor.installApp(`http://${resolveHostAddress()}:${ports.app}/api/manifest`);
// ...seed through `gql`, or `saleor.psql` for bulk rows

// suite teardown
saleor.stop();
```

`saleorStack` starts nothing, so test workers can build the same handle and call
`manage`, `psql` or `installApp` against the running stack. Run everything from the app
directory.

| Stack piece           | What it is                                                      |
| --------------------- | --------------------------------------------------------------- |
| `compose.yml`         | api, worker, Postgres, Valkey; profiles `dashboard`, `dynamodb` |
| `SALEOR_ADMIN`        | the admin every snapshot carries; `adminToken()` logs in as it  |
| `createDynamoTable`   | the `PK`/`SK` app table, plus optional `GSI1`-style indexes     |
| `resolveHostAddress`  | the host IP both the containers and the host can reach          |
| `log`, `step`, `poll` | phase-by-phase progress, so long runs don't read as hangs       |

`gql` throws on any payload `errors`, naming the mutation.

## Ports

Each suite owns its host ports in its `e2e/env.ts`: a default per port, overridable with an
`E2E_*` variable (`E2E_SALEOR_PORT`, `E2E_APP_PORT`, ...). Suites' own Compose files read the
same variables (`"${E2E_S3_PORT:-9100}:8333"`). Pick defaults that don't overlap with other
suites so they can run side by side; taken so far: 3100, 8001, 8100, 9002, 9100–9101,
14320–14321, 14520–14521, 18200, 18320, 18500, 18520, 18522.

## Saleor versions and snapshots

`SALEOR_VERSION` picks the floating tag (`3.23` by default, or `unstable-main`). CI runs every
suite against each tag in `.github/workflows/saleor-e2e.yml`.

On start, the tag is pulled and resolved to its exact build from the image labels, e.g.
`3.23.45` + revision. The snapshot is a local image `saleor-e2e-db:3.23.45-<revision>`: Postgres
with Saleor's migrations applied and the admin created. If it is missing, it is built once,
which takes a few minutes, and older snapshots for the same tag are removed. Each run starts its
own `db` container from it, which takes seconds.

The data directory lives outside the Postgres image's `VOLUME`, which is what lets
`docker commit` capture it.

## Teardown

`stop()` writes `saleor.log` and removes the stack. `E2E_KEEP_STACK=1` leaves it running for
inspection; the next `start()` removes it, or run
`docker compose -p <project> down --volumes`.

## App contract and CI

An app's suite provides:

- `pnpm test:e2e`, which builds the app and runs the tests
- `pnpm test:e2e build` and `pnpm test:e2e test`, which run each half
- results under `e2e/test-results`

Its workflow calls `.github/workflows/saleor-e2e.yml` with `app` and `build-dir`. That workflow
builds once, uploads the build, and runs the tests once per Saleor tag. The jobs for Saleor main
do not fail a PR.

`.github/actions/saleor-e2e-snapshot` restores the snapshot for the tag's current build from the
Actions cache, or builds and caches it on a miss. `saleor-e2e-snapshots.yml` refreshes main's
cache daily, so PRs rarely migrate. A tag whose build has not changed costs a cache lookup.

```bash
pnpm -C packages/e2e-saleor snapshot resolve 3.23  # the snapshot name for the current build
pnpm -C packages/e2e-saleor snapshot build 3.23    # build it unless it exists
```
