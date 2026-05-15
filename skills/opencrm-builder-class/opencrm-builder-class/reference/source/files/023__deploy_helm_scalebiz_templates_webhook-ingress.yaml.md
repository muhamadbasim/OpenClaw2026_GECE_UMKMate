# Root Source Reference - deploy/helm/scalebiz/templates/webhook-ingress.yaml

Original source path: `deploy/helm/scalebiz/templates/webhook-ingress.yaml`
Line count: 41
SHA-256: `de09acaf982aa9ab8283ed7e255791f655c8471061aa44ed8b147cb3f90ba06d`

Use this file as an exact source-shape reference when rebuilding the matching root file. Preserve imports, API calls, class names, config keys, route behavior, localStorage/cookie keys, and env variable names unless `OPENCLAW.md` explicitly overrides a visible navigation scope.

````yaml
{{- if .Values.webhookIngress.enabled }}
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: {{ include "scalebiz.fullname" . }}-webhook
  labels:
    {{- include "scalebiz.labels" . | nindent 4 }}
  {{- if or .Values.webhookIngress.annotations .Values.webhookMtls.enabled }}
  annotations:
    {{- if .Values.webhookIngress.annotations }}
    {{- toYaml .Values.webhookIngress.annotations | nindent 4 }}
    {{- end }}
    {{- if .Values.webhookMtls.enabled }}
    traefik.ingress.kubernetes.io/router.tls.options: {{ printf "%s-%s@kubernetescrd" .Release.Namespace .Values.webhookMtls.traefik.tlsOptionName | quote }}
    {{- end }}
  {{- end }}
spec:
  {{- if .Values.webhookIngress.className }}
  ingressClassName: {{ .Values.webhookIngress.className }}
  {{- end }}
  rules:
    - host: {{ .Values.webhookIngress.host }}
      http:
        paths:
          {{- range .Values.webhookIngress.paths }}
          - path: {{ . }}
            pathType: Prefix
            backend:
              service:
                name: {{ include "scalebiz.fullname" $ }}-api
                port:
                  name: http
          {{- end }}
  {{- if .Values.webhookIngress.tls.enabled }}
  tls:
    - hosts:
        - {{ .Values.webhookIngress.host }}
      secretName: {{ .Values.webhookIngress.tls.secretName }}
  {{- end }}
{{- end }}

````
