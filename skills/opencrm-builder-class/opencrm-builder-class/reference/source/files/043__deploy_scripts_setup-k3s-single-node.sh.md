# Root Source Reference - deploy/scripts/setup-k3s-single-node.sh

Original source path: `deploy/scripts/setup-k3s-single-node.sh`
Line count: 21
SHA-256: `f6582b66090c929feda0faed0f2bb43c618291b5560e0595dadf4166d90f33ff`

Use this file as an exact source-shape reference when rebuilding the matching root file. Preserve imports, API calls, class names, config keys, route behavior, localStorage/cookie keys, and env variable names unless `OPENCLAW.md` explicitly overrides a visible navigation scope.

````bash
#!/usr/bin/env bash
set -euo pipefail

if ! command -v curl >/dev/null 2>&1; then
  sudo apt-get update
  sudo apt-get install -y curl
fi

if ! command -v k3s >/dev/null 2>&1; then
  curl -sfL https://get.k3s.io | sh -
fi

sudo systemctl enable k3s
sudo systemctl restart k3s

sudo mkdir -p /etc/rancher/k3s
sudo chmod 755 /etc/rancher/k3s

echo "K3s single-node ready"
echo "Kubeconfig: /etc/rancher/k3s/k3s.yaml"

````
