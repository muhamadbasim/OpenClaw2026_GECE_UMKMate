# Root Source Reference - deploy/helm/scalebiz/values-local.yaml

Original source path: `deploy/helm/scalebiz/values-local.yaml`
Line count: 31
SHA-256: `57b258020323a30f6efe792e38a713f60e44cda25a2e2426c87a55ddf6d18d3e`

Use this file as an exact source-shape reference when rebuilding the matching root file. Preserve imports, API calls, class names, config keys, route behavior, localStorage/cookie keys, and env variable names unless `OPENCLAW.md` explicitly overrides a visible navigation scope.

````yaml
global:
  env:
    NODE_ENV: development
    FRONTEND_URL: https://local-fe.scalebiz.chat
    SOCKET_IO_CORS_ORIGIN: https://local-fe.scalebiz.chat,http://localhost:3005
    XENDIT_RECONCILIATION_ENABLED: "false"

ingress:
  appHost: local-fe.scalebiz.chat
  apiHost: local-api.scalebiz.chat
  tls:
    enabled: false

frontend:
  replicaCount: 1

api:
  replicaCount: 2

worker:
  replicaCount: 1

scheduler:
  replicaCount: 1

hpa:
  api:
    enabled: false
  worker:
    enabled: false

````
