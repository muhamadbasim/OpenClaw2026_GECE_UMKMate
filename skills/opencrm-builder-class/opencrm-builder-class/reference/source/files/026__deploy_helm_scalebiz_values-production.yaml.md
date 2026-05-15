# Root Source Reference - deploy/helm/scalebiz/values-production.yaml

Original source path: `deploy/helm/scalebiz/values-production.yaml`
Line count: 52
SHA-256: `a2327fa31cd1234e03da607ff69738b3d355e4c99f698ddcd7b07b32839d389e`

Use this file as an exact source-shape reference when rebuilding the matching root file. Preserve imports, API calls, class names, config keys, route behavior, localStorage/cookie keys, and env variable names unless `OPENCLAW.md` explicitly overrides a visible navigation scope.

````yaml
global:
  env:
    NODE_ENV: production
    FRONTEND_URL: https://app.scalebiz.chat
    SOCKET_IO_CORS_ORIGIN: https://app.scalebiz.chat

ingress:
  annotations:
    cert-manager.io/cluster-issuer: letsencrypt-prod
  appHost: app.scalebiz.chat
  apiHost: api.scalebiz.chat
  tls:
    enabled: true
    secretName: scalebiz-tls

# Enable these when moving Meta webhooks to dedicated mTLS ingress host.
webhookIngress:
  enabled: false
  host: webhook-api.scalebiz.chat
  tls:
    enabled: true
    secretName: scalebiz-webhook-tls

webhookMtls:
  enabled: false

frontend:
  replicaCount: 2

api:
  replicaCount: 2

worker:
  replicaCount: 1

scheduler:
  replicaCount: 1
  updateStrategy:
    type: Recreate

hpa:
  api:
    enabled: true
    minReplicas: 2
    maxReplicas: 8
    targetCPUUtilizationPercentage: 70
  worker:
    enabled: true
    minReplicas: 1
    maxReplicas: 6
    targetCPUUtilizationPercentage: 70

````
