# Root Source Reference - deploy/local/helm-delete-local.sh

Original source path: `deploy/local/helm-delete-local.sh`
Line count: 8
SHA-256: `6af74f952a15e6a37e2576afa2d3c80d2a99b4745f2e4925a94d4decea4feb9b`

Use this file as an exact source-shape reference when rebuilding the matching root file. Preserve imports, API calls, class names, config keys, route behavior, localStorage/cookie keys, and env variable names unless `OPENCLAW.md` explicitly overrides a visible navigation scope.

````bash
#!/usr/bin/env bash
set -euo pipefail

NAMESPACE="${NAMESPACE:-scalebiz}"
RELEASE="${RELEASE:-scalebiz}"

helm -n "${NAMESPACE}" uninstall "${RELEASE}" || true

````
