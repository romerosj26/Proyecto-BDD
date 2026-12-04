# Portabilidad: la concesionaria en un segundo gestor (Práctica 9 y 10, ejercicio 2.3)

**Gestor elegido:** SQLite 3.53.1 (motor `sqlite3` incluido en Python), frente a PostgreSQL 16, que es el gestor del proyecto. SQLite es uno de los gestores del laboratorio de comparación del taller. No se probó en MySQL, MariaDB, SQL Server ni Oracle; lo dicho sobre ellos es lo que indica el documento de la práctica y no un resultado de este equipo.

## Cómo se hizo

`practica9-12/portabilidad/comparar_sqlite.py` copia desde PostgreSQL las seis tablas que usan las cinco consultas (`cliente`, `empleado`, `vehiculo`, `vehiculorenta`, `renta`, `venta`) a una base SQLite en memoria, ejecuta cada consulta en los dos gestores y compara las filas. Se ejecuta con:

```bash
python3 practica9-12/portabilidad/comparar_sqlite.py
```

Salida de la corrida:

```text
cliente: 22 filas cargadas en SQLite 3.53.1
empleado: 10 filas cargadas en SQLite 3.53.1
vehiculo: 1127 filas cargadas en SQLite 3.53.1
vehiculorenta: 12 filas cargadas en SQLite 3.53.1
renta: 22 filas cargadas en SQLite 3.53.1
venta: 12 filas cargadas en SQLite 3.53.1
02-condiciones-like.sql: PostgreSQL 2 filas, SQLite 2 filas -> COINCIDEN (sin cambios)
03-agregadas-rentas.sql: PostgreSQL 1 filas, SQLite 1 filas -> COINCIDEN (cambio de sintaxis aplicado)
05-reunion-interna-rentas.sql: PostgreSQL 22 filas, SQLite 22 filas -> COINCIDEN (sin cambios)
09-correlacionada-todos.sql: PostgreSQL 7 filas, SQLite 7 filas -> COINCIDEN (sin cambios)
10-analitica-acumulado.sql: PostgreSQL 8 filas, SQLite 8 filas -> COINCIDEN (cambio de sintaxis aplicado)
```

## Cambios que hubo que hacer

El esquema se tradujo a mano: `SERIAL`/identidad pasó a `INTEGER PRIMARY KEY`; `VARCHAR(n)`, `CHAR(n)` y `NUMERIC(p,s)` pasaron a `TEXT` y `NUMERIC` (SQLite no aplica la longitud); `TIMESTAMP` y `DATE` pasaron a `TEXT` en formato ISO, porque SQLite no tiene tipos de fecha; y se omitieron los `CHECK` de dominio y la restricción de exclusión `ex_renta_sin_traslape` (`EXCLUDE USING gist`), que SQLite no tiene.

| Consulta | Cambio en la sentencia | ¿Estándar o extensión? | ¿Coincidieron los resultados? |
|---|---|---|---|
| `02-condiciones-like` | Ninguno | `LIKE` es estándar, pero distinguir mayúsculas queda a cargo del gestor: SQLite no distingue en ASCII (`'abc' LIKE 'ABC'` da 1) y PostgreSQL sí (da falso) | Sí. Coinciden porque en los datos las marcas siempre empiezan con mayúscula; con otros datos podría diferir |
| `03-agregadas-rentas` | `AVG(fechahoradevreal - fechahorainicio)` se reescribió con `AVG(julianday(fechahoradevreal) - julianday(fechahorainicio))` | Restar dos fechas y obtener un intervalo es estándar y PostgreSQL lo cumple; `julianday` es una extensión de SQLite | Sí, después del cambio (la duración promedio es la misma, 3 días 11:45 horas) |
| `05-reunion-interna-rentas` | Ninguno | `JOIN ... ON` y `\|\|` para concatenar son estándar | Sí |
| `09-correlacionada-todos` | Ninguno | `EXISTS` y `NOT EXISTS` son estándar | Sí |
| `10-analitica-acumulado` | `DATE_TRUNC('month', fecha)::DATE` se reescribió como `DATE(fecha, 'start of month')` | `DATE_TRUNC` y `::` son extensiones de PostgreSQL (lo estándar es `CAST(... AS DATE)`); `DATE(x, 'start of month')` es una extensión de SQLite. Las funciones de ventana (`SUM() OVER`) y `WITH` son estándar | Sí, después del cambio |

## Lo que no da error y se equivoca

- Sin el cambio, la consulta 03 **no falla en SQLite**: como las fechas son texto, `fechahoradevreal - fechahorainicio` convierte cada texto a número (toma el año) y la resta da 0. La duración promedio saldría `0.0` en lugar de 3 días 11:45 horas, y el resto de la fila sería correcto.
- Sin el cambio, la consulta 10 sí falla, con `unrecognized token: ":"` por el `::` y `no such function: DATE_TRUNC`. Un error se nota; el resultado equivocado de la consulta 03 no.
- La consulta `07-subconsulta-where-all` usa `> ALL (subconsulta)`, que es estándar pero SQLite no soporta (`near "ALL": syntax error`); habría que escribirla con `> (SELECT MAX(...))`.
- Según el documento de la práctica, en MySQL y MariaDB `||` devuelve 0 en lugar de concatenar (a menos que se active el modo `PIPES_AS_CONCAT`). La consulta 05 usa `||` en dos columnas y ahí daría resultados erróneos sin avisar; no se ejecutó en esos gestores.

## Qué habría que reescribir de los procedimientos y disparadores (ejercicio 4.3)

- **Procedimientos** (`sp_registrar_venta`, `sp_registrar_devolucion`, `sp_archivar_rentas`): están en PL/pgSQL con `RAISE EXCEPTION`, `INOUT`, `FOR ... LOOP`, `GET DIAGNOSTICS` y `SECURITY DEFINER`. SQLite no tiene procedimientos almacenados, así que esa lógica pasaría a la aplicación o a una secuencia de sentencias dentro de una transacción. En MySQL o MariaDB habría que reescribirlos con `CREATE PROCEDURE`, `DECLARE`, `SIGNAL SQLSTATE` para los errores y `DEFINER`/`SQL SECURITY` en lugar de `SECURITY DEFINER`.
- **Disparadores**: en PostgreSQL son una función aparte más `CREATE TRIGGER`; en SQLite y MySQL el cuerpo va dentro del propio `CREATE TRIGGER ... BEGIN ... END`, y en SQLite los errores se lanzan con `RAISE(ABORT, 'mensaje')`. El disparador `trg_auditar` usa `to_jsonb`, `TG_TABLE_NAME` y `TG_OP`, que no existen fuera de PostgreSQL.
- **Vistas con `WITH CHECK OPTION`, roles y `GRANT`**: SQLite no tiene roles ni permisos; MySQL no tiene `SET ROLE` por sesión igual que PostgreSQL y maneja los privilegios por cuenta.
