# GCLAW Mode

GCLAW mode is the no-sudo/rootless OpenClaw launcher for public OpenCRM rebuild sessions.

Run it from the builder-class root:

```bash
OPENCRM_FRONTEND_DOMAIN=<frontend-domain> \
OPENCRM_BACKEND_DOMAIN=<backend-domain> \
OPENCRM_SOCKET_DOMAIN=<frontend-domain> \
OPENCRM_SOCKET_PUBLIC_PATH=/socket-io \
OPENCRM_CLOUDFLARE_TUNNEL_TOKEN=<cloudflare-tunnel-token> \
npm run openclaw:gclaw
```

Recommended hostnames:

```text
crm.domain.com -> frontend + Socket.IO public path
api.domain.com -> backend API
```

The Cloudflare Tunnel public hostnames should both point to:

```text
http://127.0.0.1:8080
```

## What The Installer Does

1. Creates a GCLAW state folder under `$OPENCRM_APP/.gclaw`.
2. Starts a rootless OpenCRM proxy on `127.0.0.1:8080`.
3. Serves public progress at:
   - `https://<frontend-domain>/__gclaw`
   - `https://<backend-domain>/__gclaw`
   - JSON: `/__gclaw/progress`
4. Starts `cloudflared tunnel run --token <token>`.
5. Tries workspace-local PostgreSQL 18 + Redis from `micromamba` and `conda-forge`.
6. Verifies PostgreSQL, pgvector, and Redis.
7. Writes GCLAW env values into `$OPENCRM_APP/.env` and `.env.gclaw`; backend/frontend env files are updated when those app folders already exist.

## Rootless Rules

GCLAW containers do not have sudo. The installer does not call system package managers, service managers, Certbot, or privileged Nginx paths. It keeps runtime state under:

```text
$OPENCRM_APP/.gclaw
```

Local services are attempted first:

```text
$OPENCRM_APP/.gclaw/micromamba/envs/opencrm
$OPENCRM_APP/.gclaw/postgres
$OPENCRM_APP/.gclaw/redis
```

Only when local PostgreSQL/Redis setup fails, or pgvector cannot be enabled, should the session ask for:

```bash
DATABASE_URL=<external-postgres-with-pgvector>
REDIS_URL=<external-redis>
```

## Public Progress

The proxy page shows GCLAW runtime milestones plus the OpenClaw blueprint build gates from `OPENCLAW.md`.

Update a milestone while building:

```bash
npm run gclaw:progress -- start openclaw-source-tree "Scaffolding required files"
npm run gclaw:progress -- done openclaw-source-tree "Source tree parity complete"
npm run gclaw:progress -- block openclaw-db-import "Waiting for DATABASE_URL with pgvector"
```

Useful commands:

```bash
npm run gclaw:progress -- list
npm run gclaw:progress -- show
npm run gclaw:progress -- note "Frontend blueprint page batch 1 complete"
```

## Routing

Rootless public routing in GCLAW:

```text
Cloudflare Tunnel
  -> 127.0.0.1:8080
  -> rootless OpenCRM proxy
      crm.domain.com        -> 127.0.0.1:3005
      crm.domain.com/socket-io -> 127.0.0.1:3011/socket.io
      api.domain.com        -> 127.0.0.1:3010
```

Progress routes always stay available on the proxy even when the frontend/backend app servers are still being built.
