#!/usr/bin/env bash
# Lists your channels, then saves a draft for the first one.
#   POSTALUMA_KEY=… bash curl/first-post.sh
set -euo pipefail
api="${POSTALUMA_API:-https://api.postaluma.com}/v1"
: "${POSTALUMA_KEY:?Set POSTALUMA_KEY to a key from Settings, API}"

channels=$(curl -sS --fail-with-body "$api/channels" \
  -H "Authorization: Bearer $POSTALUMA_KEY") || { echo "$channels" >&2; exit 1; }
echo "$channels"

id=$(python3 -c 'import json, sys; print(json.load(sys.stdin)["channels"][0]["id"])' <<< "$channels")

# Without a "time" it’s a draft: you find it in your calendar’s list of posts.
curl -sS --fail-with-body "$api/posts" \
  -H "Authorization: Bearer $POSTALUMA_KEY" \
  -H "Content-Type: application/json" \
  -d "{ \"text\": \"My first post from the API\", \"channels\": [{ \"id\": \"$id\" }] }"
echo
