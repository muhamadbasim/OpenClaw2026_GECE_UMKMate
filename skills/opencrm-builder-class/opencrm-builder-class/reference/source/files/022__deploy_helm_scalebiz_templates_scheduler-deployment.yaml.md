# Root Source Reference - deploy/helm/scalebiz/templates/scheduler-deployment.yaml

Original source path: `deploy/helm/scalebiz/templates/scheduler-deployment.yaml`
Line count: 62
SHA-256: `787f20f8450d06062836af68c0ac42630a1f1d1f0695a15113d669aa1834623a`

Use this file as an exact source-shape reference when rebuilding the matching root file. Preserve imports, API calls, class names, config keys, route behavior, localStorage/cookie keys, and env variable names unless `OPENCLAW.md` explicitly overrides a visible navigation scope.

````yaml
{{- if .Values.scheduler.enabled }}
apiVersion: apps/v1
kind: Deployment
metadata:
  name: {{ include "scalebiz.fullname" . }}-scheduler
  labels:
    {{- include "scalebiz.labels" . | nindent 4 }}
    app.kubernetes.io/component: scheduler
spec:
  replicas: {{ .Values.scheduler.replicaCount }}
  minReadySeconds: {{ .Values.scheduler.minReadySeconds }}
  progressDeadlineSeconds: {{ .Values.scheduler.progressDeadlineSeconds }}
  revisionHistoryLimit: {{ .Values.scheduler.revisionHistoryLimit }}
  strategy:
    type: {{ .Values.scheduler.updateStrategy.type }}
    {{- if and (eq .Values.scheduler.updateStrategy.type "RollingUpdate") .Values.scheduler.updateStrategy.rollingUpdate }}
    rollingUpdate:
      maxUnavailable: {{ .Values.scheduler.updateStrategy.rollingUpdate.maxUnavailable }}
      maxSurge: {{ .Values.scheduler.updateStrategy.rollingUpdate.maxSurge }}
    {{- end }}
  selector:
    matchLabels:
      {{- include "scalebiz.selectorLabels" . | nindent 6 }}
      app.kubernetes.io/component: scheduler
  template:
    metadata:
      {{- with .Values.global.podAnnotations }}
      annotations:
        {{- toYaml . | nindent 8 }}
      {{- end }}
      labels:
        {{- include "scalebiz.selectorLabels" . | nindent 8 }}
        app.kubernetes.io/component: scheduler
        {{- with .Values.global.podLabels }}
        {{- toYaml . | nindent 8 }}
        {{- end }}
    spec:
      terminationGracePeriodSeconds: {{ .Values.scheduler.terminationGracePeriodSeconds }}
      {{- if .Values.global.imagePullSecrets }}
      imagePullSecrets:
        {{- toYaml .Values.global.imagePullSecrets | nindent 8 }}
      {{- end }}
      containers:
        - name: scheduler
          image: "{{ .Values.scheduler.image.repository }}:{{ .Values.scheduler.image.tag }}"
          imagePullPolicy: {{ .Values.scheduler.image.pullPolicy }}
          env:
            - name: APP_MODE
              value: scheduler
            {{- range $key, $value := .Values.scheduler.extraEnv }}
            - name: {{ $key }}
              value: {{ $value | quote }}
            {{- end }}
          envFrom:
            - configMapRef:
                name: {{ include "scalebiz.fullname" . }}-env
            - secretRef:
                name: {{ .Values.global.secretName }}
          resources:
            {{- toYaml .Values.scheduler.resources | nindent 12 }}
{{- end }}

````
