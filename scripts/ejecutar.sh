#!/usr/bin/env bash
set -euo pipefail

export PGHOST="${PGHOST:-db}"
export PGUSER="$POSTGRES_USER"
export PGPASSWORD="$POSTGRES_PASSWORD"
export PGDATABASE="$POSTGRES_DB"
RAIZ="${RAIZ:-/app}"

fallos=0

echo "=============================================================="
echo "PASO 1. La base desde cero, ejecutada dos veces seguidas"
echo "=============================================================="
bash "$RAIZ/scripts/construir-base.sh" > /dev/null
echo "Segunda corrida:"
bash "$RAIZ/scripts/construir-base.sh"

echo
echo "=============================================================="
echo "PASO 2. Consultas de las Practicas 6, 7 y 8 (algebra relacional)"
echo "=============================================================="
for archivo in "$RAIZ"/consultas/*.sql; do
  nombre="$(basename "$archivo")"
  echo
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
echo "PASO 3. Consultas de las Practicas 10 y 11 (pregunta y resultado)"
echo "=============================================================="
for archivo in "$RAIZ"/practica9-12/consultas/*.sql; do
  nombre="$(basename "$archivo")"
  esperadas="$(grep '^-- Filas:' "$archivo" | sed 's/^-- Filas: //')"
  echo
  echo "Consulta: $nombre"
  grep '^-- Pregunta:' "$archivo" | sed 's/^-- /  /'
  salida="$(psql -X -v ON_ERROR_STOP=1 -f "$archivo")"
  echo "$salida"
  obtenidas="$(echo "$salida" | grep -oE '^\([0-9]+ rows?\)' | grep -oE '[0-9]+')"
  if [ "$obtenidas" != "$esperadas" ]; then
    echo "  FALLA: devolvio $obtenidas filas y se esperaban $esperadas"
    fallos=$((fallos + 1))
  fi
done

echo
echo "=============================================================="
echo "PASO 4. Pruebas de vistas, disparadores, procedimientos y permisos"
echo "=============================================================="
for archivo in "$RAIZ"/practica9-12/pruebas/*.sql; do
  echo
  if ! psql -X -q -v ON_ERROR_STOP=1 -f "$archivo"; then
    echo "  FALLA la prueba $(basename "$archivo")"
    fallos=$((fallos + 1))
  fi
done

echo
echo "=============================================================="
bash "$RAIZ/relax/exportar-grupo.sh"

echo
if [ "$fallos" -ne 0 ]; then
  echo "$fallos verificacion(es) con fallas."
  exit 1
fi
echo "Todas las consultas y todas las pruebas pasaron."
