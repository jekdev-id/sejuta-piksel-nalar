#!/usr/bin/env bash
# Jalankan lokal (offline, D1/KV lokal): tools/dev.sh [public|grid] [port]
set -euo pipefail
cd "$(dirname "$0")/.."
ROOT=$PWD; r=${1:-public}; port=${2:-8788}
[ -f "wrangler.$r.toml" ] || cp "wrangler.$r.toml.example" "wrangler.$r.toml"
tools/build.sh "$r" >/dev/null
[ -f .dev.vars ] && cp .dev.vars "dist/$r/.dev.vars"
STATE="$ROOT/.wrangler-state"
npx wrangler d1 execute DB --local --persist-to "$STATE" --file=schema.sql --config "dist/$r/wrangler.toml" >/dev/null 2>&1 || true
cd "dist/$r" && exec npx wrangler pages dev static --port "$port" --inspector-port $((port+500)) --persist-to "$STATE" --ip 127.0.0.1 \
  --d1 DB=00000000-0000-0000-0000-000000000000 --kv IMG --binding SITE_ROLE="$r" --binding ORDER_LIMIT=5 --binding STATE_CACHE_SEC=0 ${DEV_AI:+--ai AI}
