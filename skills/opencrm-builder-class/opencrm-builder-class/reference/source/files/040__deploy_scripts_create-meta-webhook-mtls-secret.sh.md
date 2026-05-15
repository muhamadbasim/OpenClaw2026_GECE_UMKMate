# Root Source Reference - deploy/scripts/create-meta-webhook-mtls-secret.sh

Original source path: `deploy/scripts/create-meta-webhook-mtls-secret.sh`
Line count: 24
SHA-256: `e9ba7c781334588feb748cd40a5a03d40474001d7cd7bee43eb616e4394b4244`

Use this file as an exact source-shape reference when rebuilding the matching root file. Preserve imports, API calls, class names, config keys, route behavior, localStorage/cookie keys, and env variable names unless `OPENCLAW.md` explicitly overrides a visible navigation scope.

````bash
#!/usr/bin/env bash
set -euo pipefail

NAMESPACE="${NAMESPACE:-scalebiz}"
SECRET_NAME="${SECRET_NAME:-meta-webhooks-ca}"
CERT_PATH="${CERT_PATH:-./deploy/certs/meta-outbound-api-ca-2025-12.pem}"

if [ ! -f "${CERT_PATH}" ]; then
  echo "Certificate file not found: ${CERT_PATH}"
  echo "Set CERT_PATH to the Meta root CA PEM file and retry."
  exit 1
fi

kubectl create namespace "${NAMESPACE}" --dry-run=client -o yaml | kubectl apply -f -

# Keep both keys for better compatibility across controllers and tooling.
kubectl -n "${NAMESPACE}" create secret generic "${SECRET_NAME}" \
  --from-file=tls.ca="${CERT_PATH}" \
  --from-file=ca.crt="${CERT_PATH}" \
  --dry-run=client -o yaml | kubectl apply -f -

echo "Secret ${SECRET_NAME} applied in namespace ${NAMESPACE}"
echo "Source certificate: ${CERT_PATH}"

````
