# Root Source Reference - deploy/helm/scalebiz/templates/meta-webhook-tlsoption.yaml

Original source path: `deploy/helm/scalebiz/templates/meta-webhook-tlsoption.yaml`
Line count: 14
SHA-256: `f446bb5527113385115aab96d4ac3ea13dcbedc8da2fae2b045207b8b54928df`

Use this file as an exact source-shape reference when rebuilding the matching root file. Preserve imports, API calls, class names, config keys, route behavior, localStorage/cookie keys, and env variable names unless `OPENCLAW.md` explicitly overrides a visible navigation scope.

````yaml
{{- if .Values.webhookMtls.enabled }}
apiVersion: {{ .Values.webhookMtls.traefik.apiVersion }}
kind: TLSOption
metadata:
  name: {{ .Values.webhookMtls.traefik.tlsOptionName }}
  labels:
    {{- include "scalebiz.labels" . | nindent 4 }}
spec:
  clientAuth:
    secretNames:
      - {{ .Values.webhookMtls.traefik.caSecretName }}
    clientAuthType: {{ .Values.webhookMtls.traefik.clientAuthType }}
{{- end }}

````
