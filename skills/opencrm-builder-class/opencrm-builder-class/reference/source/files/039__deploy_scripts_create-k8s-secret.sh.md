# Root Source Reference - deploy/scripts/create-k8s-secret.sh

Original source path: `deploy/scripts/create-k8s-secret.sh`
Line count: 27
SHA-256: `3df3feddfe122d141db81d45e4d87d2e77c5fb8724e9e5418127b06cba3ac0e6`

Use this file as an exact source-shape reference when rebuilding the matching root file. Preserve imports, API calls, class names, config keys, route behavior, localStorage/cookie keys, and env variable names unless `OPENCLAW.md` explicitly overrides a visible navigation scope.

````bash
#!/usr/bin/env bash
set -euo pipefail

NAMESPACE="${NAMESPACE:-scalebiz}"
SECRET_NAME="${SECRET_NAME:-scalebiz-secrets}"

required_vars=(
  DATABASE_URL
  REDIS_URL
  BETTER_AUTH_SECRET
)

for name in "${required_vars[@]}"; do
  if [ -z "${!name:-}" ]; then
    echo "Missing required env var: ${name}"
    exit 1
  fi
done

kubectl create namespace "${NAMESPACE}" --dry-run=client -o yaml | kubectl apply -f -

kubectl -n "${NAMESPACE}" create secret generic "${SECRET_NAME}" \
  --from-env-file=.env \
  --dry-run=client -o yaml | kubectl apply -f -

echo "Secret ${SECRET_NAME} applied in namespace ${NAMESPACE}"

````
