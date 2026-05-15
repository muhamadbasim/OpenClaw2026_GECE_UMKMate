# Root Source Reference - deploy/helm/scalebiz/templates/api-service.yaml

Original source path: `deploy/helm/scalebiz/templates/api-service.yaml`
Line count: 22
SHA-256: `6912fe27eb354e84e2ab4659ba314832347a0da771f5bcbb150f63a3defdc3dd`

Use this file as an exact source-shape reference when rebuilding the matching root file. Preserve imports, API calls, class names, config keys, route behavior, localStorage/cookie keys, and env variable names unless `OPENCLAW.md` explicitly overrides a visible navigation scope.

````yaml
{{- if .Values.api.enabled }}
apiVersion: v1
kind: Service
metadata:
  name: {{ include "scalebiz.fullname" . }}-api
  labels:
    {{- include "scalebiz.labels" . | nindent 4 }}
    app.kubernetes.io/component: api
spec:
  type: {{ .Values.api.service.type }}
  selector:
    {{- include "scalebiz.selectorLabels" . | nindent 4 }}
    app.kubernetes.io/component: api
  ports:
    - name: http
      port: {{ .Values.api.service.port }}
      targetPort: http
    - name: socket
      port: {{ .Values.api.service.socketPort }}
      targetPort: socket
{{- end }}

````
