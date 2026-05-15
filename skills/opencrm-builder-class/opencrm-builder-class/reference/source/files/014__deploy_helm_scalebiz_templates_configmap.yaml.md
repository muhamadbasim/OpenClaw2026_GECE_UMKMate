# Root Source Reference - deploy/helm/scalebiz/templates/configmap.yaml

Original source path: `deploy/helm/scalebiz/templates/configmap.yaml`
Line count: 11
SHA-256: `0d89ae9fd7ebebc2d151028ec940779d32bbafa7069275884a9d5df9cc8589b4`

Use this file as an exact source-shape reference when rebuilding the matching root file. Preserve imports, API calls, class names, config keys, route behavior, localStorage/cookie keys, and env variable names unless `OPENCLAW.md` explicitly overrides a visible navigation scope.

````yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: {{ include "scalebiz.fullname" . }}-env
  labels:
    {{- include "scalebiz.labels" . | nindent 4 }}
data:
  {{- range $key, $value := .Values.global.env }}
  {{ $key }}: {{ $value | quote }}
  {{- end }}

````
