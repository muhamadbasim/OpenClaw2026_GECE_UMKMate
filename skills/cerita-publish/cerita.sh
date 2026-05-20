#!/usr/bin/env bash
# cerita.sh — wrapper for the Agent Publish API on cerita.basim.id
# Usage:
#   cerita.sh submit   --title T --description D --body-file F [--tags A,B] [--slug S] [--cover URL] [--idempotency-key K]
#   cerita.sh queue
#   cerita.sh preview  <slug>
#   cerita.sh approve  <slug>
#   cerita.sh reject   <slug> [reason]
#   cerita.sh edit     <slug> [--title T] [--description D] [--body-file F] [--tags A,B]
#   cerita.sh agents
#
# Required env: CERITA_BASE_URL, CERITA_AGENT_ID, CERITA_AGENT_TOKEN
# Required for admin commands: CERITA_ADMIN_TOKEN

set -euo pipefail

: "${CERITA_BASE_URL:?Set CERITA_BASE_URL (e.g. http://localhost:4321)}"

cmd="${1:-}"
shift || true

# ---------- helpers ----------

require_agent() {
  : "${CERITA_AGENT_ID:?Set CERITA_AGENT_ID}"
  : "${CERITA_AGENT_TOKEN:?Set CERITA_AGENT_TOKEN}"
}

require_admin() {
  : "${CERITA_ADMIN_TOKEN:?Set CERITA_ADMIN_TOKEN}"
}

# Print JSON pretty if jq is available, else raw
pretty() {
  if command -v jq >/dev/null 2>&1; then
    jq .
  else
    cat
  fi
}

# ---------- subcommand: submit ----------

submit() {
  require_agent

  local title="" description="" body_file="" tags_csv="" slug="" cover="" idem=""

  while [[ $# -gt 0 ]]; do
    case "$1" in
      --title)            title="$2"; shift 2;;
      --description)      description="$2"; shift 2;;
      --body-file)        body_file="$2"; shift 2;;
      --tags)             tags_csv="$2"; shift 2;;
      --slug)             slug="$2"; shift 2;;
      --cover)            cover="$2"; shift 2;;
      --idempotency-key)  idem="$2"; shift 2;;
      *) echo "Unknown option: $1" >&2; exit 2;;
    esac
  done

  [[ -z "$title" ]]       && { echo "Missing --title" >&2; exit 2; }
  [[ -z "$description" ]] && { echo "Missing --description" >&2; exit 2; }
  [[ -z "$body_file" ]]   && { echo "Missing --body-file" >&2; exit 2; }
  [[ ! -f "$body_file" ]] && { echo "Body file not found: $body_file" >&2; exit 2; }

  local body_md
  body_md=$(cat "$body_file")

  # Auto-generate idempotency key if not provided (uses content hash)
  if [[ -z "$idem" ]]; then
    if command -v sha256sum >/dev/null 2>&1; then
      idem="auto-$(printf '%s' "$title$body_md" | sha256sum | cut -c1-16)"
    else
      idem="auto-$(date +%s)-$$"
    fi
  fi

  # Build tags JSON array
  local tags_json="[]"
  if [[ -n "$tags_csv" ]]; then
    tags_json=$(printf '%s' "$tags_csv" | awk -F',' '{
      printf "[";
      for (i=1; i<=NF; i++) {
        gsub(/^[ \t]+|[ \t]+$/, "", $i);
        printf "%s\"%s\"", (i>1?",":""), $i;
      }
      printf "]"
    }')
  fi

  # Build payload via jq for safe JSON encoding (fallback to raw if jq missing)
  local payload
  if command -v jq >/dev/null 2>&1; then
    payload=$(jq -n \
      --arg title "$title" \
      --arg description "$description" \
      --arg body_md "$body_md" \
      --arg agent_id "$CERITA_AGENT_ID" \
      --arg slug "$slug" \
      --arg cover "$cover" \
      --argjson tags "$tags_json" \
      '{title: $title, description: $description, body_md: $body_md, agent_id: $agent_id, tags: $tags}
       + (if $slug != "" then {slug: $slug} else {} end)
       + (if $cover != "" then {cover: $cover} else {} end)')
  else
    echo "jq is required to safely encode JSON; please install it." >&2
    exit 2
  fi

  curl -sS -X POST "$CERITA_BASE_URL/api/agent/drafts" \
    -H "Content-Type: application/json" \
    -H "X-Agent-Token: $CERITA_AGENT_TOKEN" \
    -H "Idempotency-Key: $idem" \
    -d "$payload" | pretty
}

# ---------- subcommand: queue ----------

queue() {
  require_admin
  curl -sS -X GET "$CERITA_BASE_URL/api/admin/review" \
    -H "x-admin-token: $CERITA_ADMIN_TOKEN" | pretty
}

# ---------- subcommand: preview ----------

preview() {
  require_admin
  local slug="${1:?Missing slug}"
  curl -sS -X GET "$CERITA_BASE_URL/api/admin/review/$slug" \
    -H "x-admin-token: $CERITA_ADMIN_TOKEN" | pretty
}

# ---------- subcommand: approve ----------

approve() {
  require_admin
  local slug="${1:?Missing slug}"
  curl -sS -X PATCH "$CERITA_BASE_URL/api/admin/review/$slug" \
    -H "Content-Type: application/json" \
    -H "x-admin-token: $CERITA_ADMIN_TOKEN" \
    -d '{"action":"approve"}' | pretty
}

# ---------- subcommand: reject ----------

reject() {
  require_admin
  local slug="${1:?Missing slug}"
  local reason="${2:-}"
  local payload
  if [[ -n "$reason" ]]; then
    payload=$(jq -n --arg r "$reason" '{action:"reject", reason:$r}')
  else
    payload='{"action":"reject"}'
  fi
  curl -sS -X PATCH "$CERITA_BASE_URL/api/admin/review/$slug" \
    -H "Content-Type: application/json" \
    -H "x-admin-token: $CERITA_ADMIN_TOKEN" \
    -d "$payload" | pretty
}

# ---------- subcommand: edit ----------

edit() {
  require_admin
  local slug="${1:?Missing slug}"
  shift

  local title="" description="" body_file="" tags_csv=""
  while [[ $# -gt 0 ]]; do
    case "$1" in
      --title)        title="$2"; shift 2;;
      --description)  description="$2"; shift 2;;
      --body-file)    body_file="$2"; shift 2;;
      --tags)         tags_csv="$2"; shift 2;;
      *) echo "Unknown option: $1" >&2; exit 2;;
    esac
  done

  local updates="{}"
  if command -v jq >/dev/null 2>&1; then
    updates=$(jq -n \
      --arg title "$title" \
      --arg description "$description" \
      --arg body_md "$([[ -n "$body_file" ]] && cat "$body_file" || echo "")" \
      --arg tags_csv "$tags_csv" \
      '
      def split_tags($s): if $s == "" then null else ($s | split(",") | map(. | gsub("^[ \\t]+|[ \\t]+$";""))) end;
      ({} 
        + (if $title != "" then {title:$title} else {} end)
        + (if $description != "" then {description:$description} else {} end)
        + (if $body_md != "" then {body_md:$body_md} else {} end)
        + (if $tags_csv != "" then {tags: split_tags($tags_csv)} else {} end)
      )')
  fi

  local payload
  payload=$(jq -n --argjson u "$updates" '{action:"edit", updates:$u}')

  curl -sS -X PATCH "$CERITA_BASE_URL/api/admin/review/$slug" \
    -H "Content-Type: application/json" \
    -H "x-admin-token: $CERITA_ADMIN_TOKEN" \
    -d "$payload" | pretty
}

# ---------- subcommand: agents ----------

agents() {
  require_admin
  curl -sS -X GET "$CERITA_BASE_URL/api/admin/agents" \
    -H "x-admin-token: $CERITA_ADMIN_TOKEN" | pretty
}

# ---------- dispatch ----------

case "$cmd" in
  submit)  submit  "$@";;
  queue)   queue;;
  preview) preview "$@";;
  approve) approve "$@";;
  reject)  reject  "$@";;
  edit)    edit    "$@";;
  agents)  agents;;
  ""|-h|--help|help)
    sed -n '2,12p' "$0"
    ;;
  *) echo "Unknown command: $cmd" >&2; exit 2;;
esac
