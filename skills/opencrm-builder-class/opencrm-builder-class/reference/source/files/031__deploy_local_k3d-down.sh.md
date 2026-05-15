# Root Source Reference - deploy/local/k3d-down.sh

Original source path: `deploy/local/k3d-down.sh`
Line count: 12
SHA-256: `02eab1596caf2eef2ab9089e5cb247b39210ae281be9e81fa9374125a37c28b9`

Use this file as an exact source-shape reference when rebuilding the matching root file. Preserve imports, API calls, class names, config keys, route behavior, localStorage/cookie keys, and env variable names unless `OPENCLAW.md` explicitly overrides a visible navigation scope.

````bash
#!/usr/bin/env bash
set -euo pipefail

CLUSTER_NAME="${CLUSTER_NAME:-scalebiz-local}"

if ! command -v k3d >/dev/null 2>&1; then
  echo "k3d not found"
  exit 1
fi

k3d cluster delete "${CLUSTER_NAME}" || true

````
