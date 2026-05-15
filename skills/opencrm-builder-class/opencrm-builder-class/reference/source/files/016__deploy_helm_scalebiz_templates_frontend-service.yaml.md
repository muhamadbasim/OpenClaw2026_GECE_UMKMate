# Root Source Reference - deploy/helm/scalebiz/templates/frontend-service.yaml

Original source path: `deploy/helm/scalebiz/templates/frontend-service.yaml`
Line count: 19
SHA-256: `e2b7dbfdc897735f35b494b8afdb993d33e1565006246491ae7156ffc3d584ac`

Use this file as an exact source-shape reference when rebuilding the matching root file. Preserve imports, API calls, class names, config keys, route behavior, localStorage/cookie keys, and env variable names unless `OPENCLAW.md` explicitly overrides a visible navigation scope.

````yaml
{{- if .Values.frontend.enabled }}
apiVersion: v1
kind: Service
metadata:
  name: {{ include "scalebiz.fullname" . }}-frontend
  labels:
    {{- include "scalebiz.labels" . | nindent 4 }}
    app.kubernetes.io/component: frontend
spec:
  type: {{ .Values.frontend.service.type }}
  selector:
    {{- include "scalebiz.selectorLabels" . | nindent 4 }}
    app.kubernetes.io/component: frontend
  ports:
    - name: http
      port: {{ .Values.frontend.service.port }}
      targetPort: http
{{- end }}

````
