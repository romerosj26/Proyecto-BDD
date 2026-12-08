import csv
import io
import os
import re
import shlex
import sqlite3
import subprocess
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
PSQL = shlex.split(os.environ.get("PSQL_CMD", "docker exec -i pg-proyectoBDD psql -U postgres -d ProyectoBDD"))

TABLAS = {
    "cliente": "idcliente INTEGER PRIMARY KEY, nombre TEXT NOT NULL, apellidopaterno TEXT NOT NULL, apellidomaterno TEXT, correo TEXT NOT NULL UNIQUE, calle TEXT NOT NULL, numero TEXT NOT NULL, colonia TEXT NOT NULL, codigopostal TEXT NOT NULL, alcaldiamunicipio TEXT NOT NULL, estadocliente TEXT NOT NULL",
    "empleado": "idempleado INTEGER PRIMARY KEY, numeroempleado TEXT NOT NULL UNIQUE, nombre TEXT NOT NULL, apellidopaterno TEXT NOT NULL, apellidomaterno TEXT, telefono TEXT NOT NULL, correo TEXT NOT NULL UNIQUE",
    "vehiculo": "idvehiculo INTEGER PRIMARY KEY, vin TEXT NOT NULL UNIQUE, marca TEXT NOT NULL, modelo TEXT NOT NULL, anio INTEGER NOT NULL, color TEXT NOT NULL, kilometraje INTEGER NOT NULL, estadoinventario TEXT NOT NULL, tipo TEXT, version TEXT, placas TEXT",
    "vehiculorenta": "idvehiculo INTEGER PRIMARY KEY REFERENCES vehiculo, tarifadiaria NUMERIC NOT NULL, categoria TEXT NOT NULL",
    "renta": "idrenta INTEGER PRIMARY KEY, idcliente INTEGER NOT NULL REFERENCES cliente, idempleado INTEGER NOT NULL REFERENCES empleado, idvehiculo INTEGER NOT NULL REFERENCES vehiculorenta, fechahorainicio TEXT NOT NULL, fechahoradevprevista TEXT NOT NULL, fechahoradevreal TEXT, tarifaaplicada NUMERIC NOT NULL, importetotal NUMERIC NOT NULL, estado TEXT NOT NULL",
    "venta": "idventa INTEGER PRIMARY KEY, idcliente INTEGER NOT NULL REFERENCES cliente, idempleado INTEGER NOT NULL REFERENCES empleado, fecha TEXT NOT NULL, importetotal NUMERIC NOT NULL",
}

CONSULTAS = [
    ("02-condiciones-like.sql", None),
    ("03-agregadas-rentas.sql", """SELECT COUNT(*) AS rentas, COUNT(fechahoradevreal) AS con_devolucion, SUM(importetotal) AS suma,
       ROUND(AVG(importetotal), 2) AS promedio, MIN(importetotal) AS minimo, MAX(importetotal) AS maximo,
       AVG(julianday(fechahoradevreal) - julianday(fechahorainicio)) AS duracion_promedio
FROM renta"""),
    ("05-reunion-interna-rentas.sql", None),
    ("09-correlacionada-todos.sql", None),
    ("10-analitica-acumulado.sql", """WITH mensual AS (
    SELECT DATE(fecha, 'start of month') AS mes, SUM(importetotal) AS total
    FROM venta
    GROUP BY DATE(fecha, 'start of month')
)
SELECT mes, total, SUM(total) OVER (ORDER BY mes) AS acumulado
FROM mensual
ORDER BY mes"""),
]


def pg(consulta):
    sql = consulta.strip().rstrip(";")
    r = subprocess.run(PSQL + ["-X", "-q", "-c", f"COPY ({sql}) TO STDOUT WITH CSV HEADER"], capture_output=True, text=True, check=True)
    return list(csv.reader(io.StringIO(r.stdout)))


def cuerpo(archivo):
    texto = (RAIZ / "consultas" / archivo).read_text(encoding="utf-8")
    return "\n".join(l for l in texto.splitlines() if not l.startswith("--"))


def dias(valor):
    if valor == "":
        return None
    m = re.match(r"^(?:(\d+) days? )?(\d+):(\d+):(\d+(?:\.\d+)?)$", valor)
    d, h, mi, s = m.groups()
    return int(d or 0) + (int(h) * 3600 + int(mi) * 60 + float(s)) / 86400


def normaliza(fila):
    salida = []
    for v in fila:
        if v is None:
            salida.append("")
            continue
        s = str(v)
        try:
            salida.append(f"{float(s):.2f}" if re.match(r"^-?\d+(\.\d+)?$", s) else s)
        except ValueError:
            salida.append(s)
    return salida


def main():
    lite = sqlite3.connect(":memory:")
    lite.execute("PRAGMA foreign_keys = ON")
    for tabla, columnas in TABLAS.items():
        lite.execute(f"CREATE TABLE {tabla} ({columnas})")
        filas = pg(f"SELECT * FROM {tabla}")
        marcas = ",".join("?" * len(filas[0]))
        lite.executemany(f"INSERT INTO {tabla} VALUES ({marcas})", [[None if c == "" else c for c in f] for f in filas[1:]])
        print(f"{tabla}: {len(filas) - 1} filas cargadas en SQLite {sqlite3.sqlite_version}")
    todo_bien = True
    for archivo, version_sqlite in CONSULTAS:
        origen = cuerpo(archivo)
        enc, *filas_pg = pg(origen)
        cur = lite.execute(version_sqlite or origen.strip().rstrip(";"))
        filas_lite = [list(f) for f in cur.fetchall()]
        if archivo.startswith("03-"):
            d_pg = dias(filas_pg[0][-1])
            d_lt = filas_lite[0][-1]
            coincide_dur = abs(d_pg - d_lt) < 1e-6
            filas_pg = [f[:-1] for f in filas_pg]
            filas_lite = [f[:-1] for f in filas_lite]
        else:
            coincide_dur = True
        iguales = [normaliza(f) for f in filas_pg] == [normaliza(f) for f in filas_lite] and coincide_dur
        todo_bien = todo_bien and iguales
        print(f"{archivo}: PostgreSQL {len(filas_pg)} filas, SQLite {len(filas_lite)} filas -> {'COINCIDEN' if iguales else 'DIFERENTES'}"
              + (" (cambio de sintaxis aplicado)" if version_sqlite else " (sin cambios)"))
    sys.exit(0 if todo_bien else 1)


main()
