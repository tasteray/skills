#!/usr/bin/env bash
# One-time setup of interclaude-hub: deploy, set the webhook secret, create the Linear webhook.
# Needs: `bunx cf auth login` with access to the TasteRay Cloudflare account, and LINEAR_API_KEY (a Linear
# personal API key of a workspace admin) in the environment. On a new account also LINEAR_OAUTH_CLIENT_ID
# and LINEAR_OAUTH_CLIENT_SECRET: the deploy needs them, and an existing Worker keeps the ones it has. Secrets are never printed.
set -euo pipefail
cd "$(dirname "$0")/.."

: "${LINEAR_API_KEY:?Set LINEAR_API_KEY to a Linear personal API key (Settings > Security & access)}"
TEAM_ID="${LINEAR_TEAM_ID:-$(grep -oE "LINEAR_TEAM_ID: bindings\.text\('[^']+'" cloudflare.config.ts | cut -d"'" -f2)}"

bun install --frozen-lockfile
secret="$(openssl rand -hex 32)"
secrets_file="$(mktemp)"
trap 'rm -f "$secrets_file"' EXIT
{
  echo "LINEAR_WEBHOOK_SECRET=$secret"
  if [ -n "${LINEAR_OAUTH_CLIENT_ID:-}" ]; then echo "LINEAR_OAUTH_CLIENT_ID=$LINEAR_OAUTH_CLIENT_ID"; fi
  if [ -n "${LINEAR_OAUTH_CLIENT_SECRET:-}" ]; then echo "LINEAR_OAUTH_CLIENT_SECRET=$LINEAR_OAUTH_CLIENT_SECRET"; fi
} >"$secrets_file"
deploy_out="$(bunx cf deploy --secrets-file "$secrets_file" 2>&1 | tee /dev/stderr)"
HUB_URL="${HUB_URL:-$(grep -oE 'https://[a-z0-9.-]+\.workers\.dev' <<<"$deploy_out" | head -1)}"
: "${HUB_URL:?Could not read the Worker URL from the deploy output; pass HUB_URL=https://...}"
echo "Hub URL: $HUB_URL"

body="$(SECRET="$secret" URL="$HUB_URL/linear/webhook" TEAM="$TEAM_ID" node -e '
  process.stdout.write(JSON.stringify({
    query: "mutation($input: WebhookCreateInput!) { webhookCreate(input: $input) { success webhook { id url enabled } } }",
    variables: { input: { label: "InterClaude hub", url: process.env.URL, teamId: process.env.TEAM, resourceTypes: ["Issue", "Comment"], secret: process.env.SECRET, enabled: true } },
  }))')"
printf '%s' "$body" | curl -sS https://api.linear.app/graphql -H 'Content-Type: application/json' -H "Authorization: $LINEAR_API_KEY" --data @- \
  | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{const r=JSON.parse(s);if(!r.data?.webhookCreate?.success){console.error(JSON.stringify(r.errors??r));process.exit(1)}console.log("Linear webhook created:",r.data.webhookCreate.webhook.id)})'

curl -sS "$HUB_URL/health"; echo
