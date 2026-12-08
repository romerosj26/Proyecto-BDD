#!/usr/bin/env bash
set -euo pipefail

: "${DATABASE_URL:?Falta DATABASE_URL}"

export PGOPTIONS="${PGOPTIONS:--c client_min_messages=warning}"
INITDB="${INITDB:-/initdb}"
DATOS="${DATOS:-/datos}"

cp "$DATOS"/*.csv /tmp/

if [ "${RECREAR:-0}" = "1" ]; then
  echo "Borrando el esquema public de la base remota"
  psql -X -q "$DATABASE_URL" -v ON_ERROR_STOP=1 -c "DROP SCHEMA public CASCADE" -c "CREATE SCHEMA public"
fi

for archivo in "$INITDB"/10-*.sql "$INITDB"/20-*.sql "$INITDB"/30-*.sql "$INITDB"/40-*.sql "$INITDB"/50-*.sql; do
  echo "Ejecutando $(basename "$archivo")"
  psql -X -q "$DATABASE_URL" -v ON_ERROR_STOP=1 -f "$archivo" > /dev/null
done

echo "Base remota cargada. Renglones por tabla:"
psql -X "$DATABASE_URL" -c "SELECT t.tabla, (xpath('//c/text()', query_to_xml('SELECT count(*) AS c FROM ' || quote_ident(t.tabla), false, true, '')))[1]::text AS renglones FROM (SELECT tablename AS tabla FROM pg_tables WHERE schemaname = 'public') t ORDER BY t.tabla"
