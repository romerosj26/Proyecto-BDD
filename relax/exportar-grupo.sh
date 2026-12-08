#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
psql -X -q -A -t -v ON_ERROR_STOP=1 -f exportar-grupo.sql -o grupo.txt
echo "relax/grupo.txt generado: $(grep -c '^    [0-9]' grupo.txt) filas en $(grep -c ' = {$' grupo.txt) relaciones"
