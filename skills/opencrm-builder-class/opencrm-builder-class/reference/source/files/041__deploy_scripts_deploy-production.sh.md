# Root Source Reference - deploy/scripts/deploy-production.sh

Original source path: `deploy/scripts/deploy-production.sh`
Line count: 44
SHA-256: `29b24848d3b5c6380bf4024ddadcf721cca192beabf739bbdf77a1578c527530`

Use this file as an exact source-shape reference when rebuilding the matching root file. Preserve imports, API calls, class names, config keys, route behavior, localStorage/cookie keys, and env variable names unless `OPENCLAW.md` explicitly overrides a visible navigation scope.

````bash
#!/usr/bin/env bash
set -euo pipefail

NAMESPACE="${NAMESPACE:-scalebiz}"
RELEASE="${RELEASE:-scalebiz}"
IMAGE_TAG="${IMAGE_TAG:-latest}"
REGISTRY_OWNER="${REGISTRY_OWNER:-REPLACE_ME}"

# Backward compatibility for existing scheduler Deployment strategy.
if kubectl -n "${NAMESPACE}" get deployment "${RELEASE}-scheduler" >/dev/null 2>&1; then
  current_scheduler_strategy="$(kubectl -n "${NAMESPACE}" get deployment "${RELEASE}-scheduler" -o jsonpath='{.spec.strategy.type}' || true)"
  if [ "${current_scheduler_strategy}" = "RollingUpdate" ]; then
    echo "Patching ${RELEASE}-scheduler strategy to Recreate (one-time compatibility fix)..."
    kubectl -n "${NAMESPACE}" patch deployment "${RELEASE}-scheduler" \
      --type='json' \
      -p='[{"op":"replace","path":"/spec/strategy","value":{"type":"Recreate"}}]'
  fi
fi

helm upgrade --install "${RELEASE}" ./deploy/helm/scalebiz \
  --namespace "${NAMESPACE}" \
  --create-namespace \
  --atomic \
  --wait \
  --timeout 10m \
  --history-max 20 \
  -f ./deploy/helm/scalebiz/values.yaml \
  -f ./deploy/helm/scalebiz/values-production.yaml \
  --set api.image.repository="ghcr.io/${REGISTRY_OWNER}/scalebiz-backend" \
  --set api.image.tag="${IMAGE_TAG}" \
  --set worker.image.repository="ghcr.io/${REGISTRY_OWNER}/scalebiz-backend" \
  --set worker.image.tag="${IMAGE_TAG}" \
  --set scheduler.image.repository="ghcr.io/${REGISTRY_OWNER}/scalebiz-backend" \
  --set scheduler.image.tag="${IMAGE_TAG}" \
  --set frontend.image.repository="ghcr.io/${REGISTRY_OWNER}/scalebiz-frontend" \
  --set frontend.image.tag="${IMAGE_TAG}"

kubectl -n "${NAMESPACE}" rollout status deployment/"${RELEASE}"-api --timeout=300s
kubectl -n "${NAMESPACE}" rollout status deployment/"${RELEASE}"-frontend --timeout=300s
kubectl -n "${NAMESPACE}" rollout status deployment/"${RELEASE}"-worker --timeout=300s
kubectl -n "${NAMESPACE}" rollout status deployment/"${RELEASE}"-scheduler --timeout=300s

kubectl -n "${NAMESPACE}" get pods

````
