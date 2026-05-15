# Root Source Reference - deploy/local/k3s-tunnel-down.sh

Original source path: `deploy/local/k3s-tunnel-down.sh`
Line count: 32
SHA-256: `d1750757a9d78229476b4897b63c1f98e689f3c5afbe66daaf4274389006f9e3`

Use this file as an exact source-shape reference when rebuilding the matching root file. Preserve imports, API calls, class names, config keys, route behavior, localStorage/cookie keys, and env variable names unless `OPENCLAW.md` explicitly overrides a visible navigation scope.

````bash
#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
COLLAB_DIR="${ROOT_DIR}/.collaborator"

mkdir -p "${COLLAB_DIR}"

kill_pid_file() {
  local file="$1"
  if [ -f "${file}" ]; then
    local pid
    pid="$(cat "${file}")"
    if [ -n "${pid}" ]; then
      kill "${pid}" 2>/dev/null || true
    fi
    rm -f "${file}"
  fi
}

kill_pid_file "${COLLAB_DIR}/cloudflared-k3s.pid"
kill_pid_file "${COLLAB_DIR}/bridge-3005.pid"
kill_pid_file "${COLLAB_DIR}/bridge-3010.pid"
kill_pid_file "${COLLAB_DIR}/bridge-3011.pid"

# Fallback for stale bridge processes whose pid files are missing.
pkill -f "socat TCP-LISTEN:3005,reuseaddr,fork TCP:127.0.0.1:80" >/dev/null 2>&1 || true
pkill -f "socat TCP-LISTEN:3010,reuseaddr,fork TCP:127.0.0.1:80" >/dev/null 2>&1 || true
pkill -f "socat TCP-LISTEN:3011,reuseaddr,fork TCP:127.0.0.1:80" >/dev/null 2>&1 || true

echo "k3s tunnel stopped"

````
