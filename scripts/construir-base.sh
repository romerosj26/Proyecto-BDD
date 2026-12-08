#!/usr/bin/env bash
set -euo pipefail

export PGHOST="${PGHOST:-db}"
export PGUSER="${POSTGRES_USER:?}"
export PGPASSWORD="${POSTGRES_PASSWORD:?}"
export PGOPTIONS="${PGOPTIONS:--c client_min_messages=warning}"
BASE="${POSTGRES_DB:?}"
INITDB="${INITDB:-/initdb}"
DATOS="${DATOS:-/datos}"

cp "$DATOS"/*.csv /tmp/

echo "DROP DATABASE y CREATE DATABASE de $BASE"
psql -X -q -d postgres -v ON_ERROR_STOP=1 -c "DROP DATABASE IF EXISTS \"$BASE\" WITH (FORCE)" -c "CREATE DATABASE \"$BASE\""

for archivo in "$INITDB"/*.sql; do
  echo "Ejecutando $(basename "$archivo")"
  psql -X -q -d "$BASE" -v ON_ERROR_STOP=1 -f "$archivo" > /dev/null
done

echo "Base $BASE reconstruida. Renglones por tabla:"
psql -X -d "$BASE" -c "SELECT t.tabla, (xpath('//c/text()', query_to_xml('SELECT count(*) AS c FROM ' || quote_ident(t.tabla), false, true, '')))[1]::text AS renglones FROM (SELECT tablename AS tabla FROM pg_tables WHERE schemaname = 'public') t ORDER BY t.tabla"
