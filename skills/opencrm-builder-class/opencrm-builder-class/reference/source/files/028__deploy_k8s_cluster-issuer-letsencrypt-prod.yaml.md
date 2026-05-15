# Root Source Reference - deploy/k8s/cluster-issuer-letsencrypt-prod.yaml

Original source path: `deploy/k8s/cluster-issuer-letsencrypt-prod.yaml`
Line count: 15
SHA-256: `ee76a5634e6e102c3a3b45d3660ad4477258404a7893ce9420d1c2bac8ee8c91`

Use this file as an exact source-shape reference when rebuilding the matching root file. Preserve imports, API calls, class names, config keys, route behavior, localStorage/cookie keys, and env variable names unless `OPENCLAW.md` explicitly overrides a visible navigation scope.

````yaml
apiVersion: cert-manager.io/v1
kind: ClusterIssuer
metadata:
  name: letsencrypt-prod
spec:
  acme:
    email: ops@scalebiz.chat
    server: https://acme-v02.api.letsencrypt.org/directory
    privateKeySecretRef:
      name: letsencrypt-prod-account-key
    solvers:
      - http01:
          ingress:
            class: traefik

````
