# Root Source Reference - deploy/helm/scalebiz/templates/_helpers.tpl

Original source path: `deploy/helm/scalebiz/templates/_helpers.tpl`
Line count: 34
SHA-256: `15dc0f07f38dd9f6624cc6e185f1caf4215eac0898eeac6fc4ba1b5b7e957a72`

Use this file as an exact source-shape reference when rebuilding the matching root file. Preserve imports, API calls, class names, config keys, route behavior, localStorage/cookie keys, and env variable names unless `OPENCLAW.md` explicitly overrides a visible navigation scope.

````
{{- define "scalebiz.name" -}}
{{- default .Chart.Name .Values.nameOverride | trunc 63 | trimSuffix "-" -}}
{{- end -}}

{{- define "scalebiz.fullname" -}}
{{- if .Values.fullnameOverride -}}
{{- .Values.fullnameOverride | trunc 63 | trimSuffix "-" -}}
{{- else -}}
{{- $name := default .Chart.Name .Values.nameOverride -}}
{{- if contains $name .Release.Name -}}
{{- .Release.Name | trunc 63 | trimSuffix "-" -}}
{{- else -}}
{{- printf "%s-%s" .Release.Name $name | trunc 63 | trimSuffix "-" -}}
{{- end -}}
{{- end -}}
{{- end -}}

{{- define "scalebiz.chart" -}}
{{- printf "%s-%s" .Chart.Name .Chart.Version | replace "+" "_" | trunc 63 | trimSuffix "-" -}}
{{- end -}}

{{- define "scalebiz.labels" -}}
helm.sh/chart: {{ include "scalebiz.chart" . }}
app.kubernetes.io/name: {{ include "scalebiz.name" . }}
app.kubernetes.io/instance: {{ .Release.Name }}
app.kubernetes.io/version: {{ .Chart.AppVersion | quote }}
app.kubernetes.io/managed-by: {{ .Release.Service }}
{{- end -}}

{{- define "scalebiz.selectorLabels" -}}
app.kubernetes.io/name: {{ include "scalebiz.name" . }}
app.kubernetes.io/instance: {{ .Release.Name }}
{{- end -}}

````
