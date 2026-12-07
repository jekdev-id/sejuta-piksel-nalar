#!/usr/bin/env bash
# Rakit dist/<peran>/ (wrangler.toml + functions + src + statis) untuk tiap proyek Pages.
# Pakai: D1_ID=... KV_ID=... tools/build.sh [public|grid|all]
# Butuh wrangler.public.toml / wrangler.grid.toml (salin dari *.toml.example).
set -euo pipefail
cd "$(dirname "$0")/.."
roles=${1:-all}; [ "$roles" = all ] && roles="public grid"
for r in $roles; do
  [ -f "wrangler.$r.toml" ] || { echo "wrangler.$r.toml belum ada — salin dari wrangler.$r.toml.example"; exit 1; }
  d=dist/$r; rm -rf "$d"; mkdir -p "$d"
  cp -r functions src "$d/"; cp -r "static/$r" "$d/static"; cp -r frontend/vendor frontend/spn-data.js "$d/static/"
  cp frontend/web/shared.js frontend/web/shared.css frontend/web/nalo.js frontend/web/nalochat.js frontend/web/i18n.js "$d/static/"
  [ "$r" = grid ] && cp frontend/web/gridpage.js frontend/web/gridpage.css "$d/static/"
  sed -e 's#pages_build_output_dir = ".*"#pages_build_output_dir = "static"#' \
      -e "0,/database_id = \".*\"/s##database_id = \"${D1_ID:-00000000-0000-0000-0000-000000000000}\"#" \
      -e "s#^id = \".*\"#id = \"${KV_ID:-local0000000000000000000000000000}\"#" "wrangler.$r.toml" > "$d/wrangler.toml"
  cp schema.sql "$d/"
  echo "dist/$r siap"
done
