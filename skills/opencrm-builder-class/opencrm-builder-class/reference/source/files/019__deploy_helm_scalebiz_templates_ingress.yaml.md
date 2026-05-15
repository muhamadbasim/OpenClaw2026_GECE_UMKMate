# Root Source Reference - deploy/helm/scalebiz/templates/ingress.yaml

Original source path: `deploy/helm/scalebiz/templates/ingress.yaml`
Line count: 52
SHA-256: `e7c8af181faef04c15fa7aa35cd3f4a022bcfa7f05bf94de24d7509f759612ba`

Use this file as an exact source-shape reference when rebuilding the matching root file. Preserve imports, API calls, class names, config keys, route behavior, localStorage/cookie keys, and env variable names unless `OPENCLAW.md` explicitly overrides a visible navigation scope.

````yaml
{{- if .Values.ingress.enabled }}
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: {{ include "scalebiz.fullname" . }}
  labels:
    {{- include "scalebiz.labels" . | nindent 4 }}
  annotations:
    {{- if .Values.ingress.annotations }}
    {{- toYaml .Values.ingress.annotations | nindent 4 }}
    {{- end }}
spec:
  {{- if .Values.ingress.className }}
  ingressClassName: {{ .Values.ingress.className }}
  {{- end }}
  rules:
    - host: {{ .Values.ingress.appHost }}
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: {{ include "scalebiz.fullname" . }}-frontend
                port:
                  name: http
    - host: {{ .Values.ingress.apiHost }}
      http:
        paths:
          - path: /socket.io
            pathType: Prefix
            backend:
              service:
                name: {{ include "scalebiz.fullname" . }}-api
                port:
                  name: socket
          - path: /
            pathType: Prefix
            backend:
              service:
                name: {{ include "scalebiz.fullname" . }}-api
                port:
                  name: http
  {{- if .Values.ingress.tls.enabled }}
  tls:
    - hosts:
        - {{ .Values.ingress.appHost }}
        - {{ .Values.ingress.apiHost }}
      secretName: {{ .Values.ingress.tls.secretName }}
  {{- end }}
{{- end }}

````
