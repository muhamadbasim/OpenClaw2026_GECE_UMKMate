# Root Source Reference - deploy/local/k3d-up.sh

Original source path: `deploy/local/k3d-up.sh`
Line count: 30
SHA-256: `482c7d6c9ec5d9641cbd98f42107eae75fc3df8dbbeb3d7ba1eae3b3e88cfcb6`

Use this file as an exact source-shape reference when rebuilding the matching root file. Preserve imports, API calls, class names, config keys, route behavior, localStorage/cookie keys, and env variable names unless `OPENCLAW.md` explicitly overrides a visible navigation scope.

````bash
#!/usr/bin/env bash
set -euo pipefail

CLUSTER_NAME="${CLUSTER_NAME:-scalebiz-local}"
K8S_IMAGE="${K8S_IMAGE:-rancher/k3s:v1.31.5-k3s1}"

if ! command -v k3d >/dev/null 2>&1; then
  echo "k3d not found. Install first: https://k3d.io"
  exit 1
fi

if k3d cluster list | grep -q "${CLUSTER_NAME}"; then
  echo "Cluster ${CLUSTER_NAME} already exists, ensuring it is running..."
  k3d cluster start "${CLUSTER_NAME}" --wait
  echo "Cluster ${CLUSTER_NAME} ready"
  echo "kubectl context: k3d-${CLUSTER_NAME}"
  exit 0
fi

k3d cluster create "${CLUSTER_NAME}" \
  --image "${K8S_IMAGE}" \
  --servers 1 \
  --agents 2 \
  -p "80:80@loadbalancer" \
  -p "443:443@loadbalancer" \
  --wait

echo "Cluster ${CLUSTER_NAME} created"
echo "kubectl context: k3d-${CLUSTER_NAME}"

````
