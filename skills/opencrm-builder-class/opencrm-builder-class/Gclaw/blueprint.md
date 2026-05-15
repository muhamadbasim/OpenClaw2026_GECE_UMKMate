# Blueprint - GCLAW Mode

## Objective

Provide a no-sudo/rootless OpenClaw mode for GCLAW containers so OpenCRM can be rebuilt with public progress visibility while local PostgreSQL, Redis, proxy, and Cloudflare Tunnel run inside the workspace.

## Contract

- Entrypoint: `npm run openclaw:gclaw`.
- Required env:
  - `OPENCRM_FRONTEND_DOMAIN`
  - `OPENCRM_BACKEND_DOMAIN`
  - `OPENCRM_CLOUDFLARE_TUNNEL_TOKEN`
- Optional env:
  - `OPENCRM_SOCKET_DOMAIN` defaults to `OPENCRM_FRONTEND_DOMAIN`
  - `OPENCRM_SOCKET_PUBLIC_PATH` defaults to `/socket-io`
  - `OPENCRM_APP` defaults to `$HOME/.openclaw/workspace/opencrm-app`
  - `OPENCRM_GCLAW_PROXY_PORT` defaults to `8080`
  - `OPENCRM_BACKEND_PORT` defaults to `3010`
  - `OPENCRM_SOCKET_PORT` defaults to `3011`
  - `OPENCRM_FRONTEND_PORT` defaults to `3005`

## Rootless Infra

- No privileged OS install commands.
- PostgreSQL 18 and Redis are installed under `$OPENCRM_APP/.gclaw/micromamba` with `micromamba` + `conda-forge`.
- PostgreSQL data lives in `$OPENCRM_APP/.gclaw/postgres`.
- Redis data/logs live in `$OPENCRM_APP/.gclaw/redis`.
- Proxy, tunnel, and service logs live in `$OPENCRM_APP/.gclaw/logs`.
- PID files live in `$OPENCRM_APP/.gclaw/run`.

## Public Progress

- Progress page: `/__gclaw`.
- Progress JSON: `/__gclaw/progress`.
- Progress state file: `$OPENCRM_APP/.gclaw/progress.json`.
- CLI updates: `npm run gclaw:progress -- <command>`.

## Milestones

GCLAW runtime milestones:

- `gclaw-env`
- `gclaw-proxy`
- `gclaw-tunnel`
- `gclaw-micromamba`
- `gclaw-postgres`
- `gclaw-redis`
- `gclaw-env-files`

OpenClaw blueprint build gates:

- `openclaw-toolchain`
- `openclaw-docs`
- `openclaw-scaffold`
- `openclaw-source-tree`
- `openclaw-app-env`
- `openclaw-services`
- `openclaw-db-import`
- `openclaw-prisma`
- `openclaw-seed`
- `openclaw-auth`
- `openclaw-backend`
- `openclaw-frontend`
- `openclaw-realtime`
- `openclaw-verify`

## Implementation Status

### Done

- [x] GCLAW runbook.
- [x] Rootless installer entrypoint.
- [x] Rootless public proxy with progress route.
- [x] Progress CLI.

### Pending

- App generation still follows `OPENCLAW.md` gates and writes only to `$OPENCRM_APP`.
