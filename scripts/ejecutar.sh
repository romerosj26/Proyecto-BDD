#!/usr/bin/env bash
set -euo pipefail

export PGHOST="${PGHOST:-db}"
export PGUSER="$POSTGRES_USER"
export PGPASSWORD="$POSTGRES_PASSWORD"
export PGDATABASE="$POSTGRES_DB"
RAIZ="${RAIZ:-/app}"

echo "Base de datos lista. Tablas y filas:"
psql -X -c "SELECT t.tabla, (xpath('//c/text()', query_to_xml('SELECT count(*) AS c FROM ' || t.tabla, false, true, '')))[1]::text AS filas FROM (SELECT tablename AS tabla FROM pg_tables WHERE schemaname = 'public') t ORDER BY t.tabla"

fallos=0
for archivo in "$RAIZ"/consultas/*.sql; do
  nombre="$(basename "$archivo")"
  echo
  echo "=============================================================="
  echo "Consulta: $nombre"
  grep '^-- Pregunta:' "$archivo" | sed 's/^-- /  /'
  echo "  Algebra:"
  grep '^-- Algebra:' "$archivo" | sed 's/^-- Algebra: /    /'
  echo "  Resultado:"
  salida="$(psql -X -v ON_ERROR_STOP=1 -f "$archivo")"
  echo "$salida"
  if ! echo "$salida" | grep -qE '^ equivalencia +\| +0$'; then
    echo "  FALLA la verificacion de equivalencia en $nombre"
    fallos=$((fallos + 1))
  fi
done

echo
echo "=============================================================="
bash "$RAIZ/relax/exportar-grupo.sh"

if [ "$fallos" -ne 0 ]; then
  echo "$fallos consulta(s) con diferencias."
  exit 1
fi
echo "Todas las consultas coinciden con su traduccion literal del algebra."
