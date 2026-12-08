# Rendimiento: el efecto de un índice (Prácticas 10 y 11, ejercicio 3.3)

Mediciones hechas con PostgreSQL 16.15 (imagen `postgres:16`), con `practica9-12/rendimiento/rendimiento.sql`. El script crea la tabla `renta_simulada` con 300000 renglones de rentas generadas con `generate_series` (20000 clientes distintos, 12 vehículos de renta, tres años de fechas), mide, y borra todo al terminar. Para repetirlo:

```bash
docker exec -i pg-proyectoBDD psql -U postgres -d ProyectoBDD < practica9-12/rendimiento/rendimiento.sql
```

Los tiempos cambian de una máquina y de una corrida a otra; los de abajo son de una corrida y lo que importa es la proporción. `EXPLAIN` no es parte de ANSI SQL y su salida cambia con cada gestor.

La consulta con filtro busca las rentas de un cliente:

```sql
SELECT idrenta, fechahorainicio, importetotal FROM renta_simulada WHERE idcliente = 12345;
```

## 1. Plan antes del índice

```text
                               QUERY PLAN                               
------------------------------------------------------------------------
 Seq Scan on renta_simulada (actual time=0.338..10.513 rows=15 loops=1)
   Filter: (idcliente = 12345)
   Rows Removed by Filter: 299985
   Buffers: shared hit=2500
 Planning:
   Buffers: shared hit=9
 Planning Time: 0.078 ms
 Execution Time: 10.527 ms
(8 rows)
```

## 2. Plan después de `CREATE INDEX ix_renta_simulada_cliente ON renta_simulada (idcliente)` y `ANALYZE`

```text
                                           QUERY PLAN                                            
-------------------------------------------------------------------------------------------------
 Bitmap Heap Scan on renta_simulada (actual time=0.027..0.043 rows=15 loops=1)
   Recheck Cond: (idcliente = 12345)
   Heap Blocks: exact=15
   Buffers: shared hit=15 read=3
   ->  Bitmap Index Scan on ix_renta_simulada_cliente (actual time=0.020..0.020 rows=15 loops=1)
         Index Cond: (idcliente = 12345)
         Buffers: shared read=3
 Planning:
   Buffers: shared hit=16 read=1
 Planning Time: 0.102 ms
 Execution Time: 0.058 ms
(11 rows)
```

## 3. Qué cambió

| | Antes | Después |
|---|---|---|
| Operador de acceso | Seq Scan | Bitmap Index Scan + Bitmap Heap Scan |
| Páginas leídas | 2500 | 18 (15 de la tabla y 3 del índice) |
| Filas descartadas por el filtro | 299985 | 0 |
| Tiempo de ejecución | 10.527 ms | 0.058 ms |

La consulta pasó a ser unas **181 veces más rápida**. Antes leía toda la tabla (2500 páginas) para quedarse con 15 renglones; con el índice va directo a las páginas que los contienen. El plan usa un Bitmap Index Scan y no un Index Scan simple porque los 15 renglones están repartidos en 15 páginas distintas, y el bitmap deja leer cada página una sola vez.

## 4. Consultas que no aprovechan ese índice

**a) Una expresión sobre la columna.** El índice guarda `idcliente`, no `idcliente::TEXT`, así que un filtro que transforma la columna no puede recorrerlo (y un `LIKE` que empieza con `%` tampoco puede usar un árbol B):

```sql
SELECT idrenta, fechahorainicio, importetotal FROM renta_simulada WHERE idcliente::TEXT LIKE '%345';
```

```text
                               QUERY PLAN                                
-------------------------------------------------------------------------
 Seq Scan on renta_simulada (actual time=0.056..23.663 rows=300 loops=1)
   Filter: ((idcliente)::text ~~ '%345'::text)
   Rows Removed by Filter: 299700
   Buffers: shared hit=2500
 Planning:
   Buffers: shared hit=6
 Planning Time: 0.030 ms
 Execution Time: 23.683 ms
(8 rows)
```

**b) Una condición poco selectiva.** Aunque `estado` tuviera un índice, un filtro que devuelve el 60 % de los renglones se resuelve mejor leyendo la tabla completa en orden que saltando entre el índice y la tabla:

```sql
SELECT idrenta, importetotal FROM renta_simulada WHERE estado = 'Finalizada';
```

```text
                                 QUERY PLAN                                 
----------------------------------------------------------------------------
 Seq Scan on renta_simulada (actual time=0.005..20.557 rows=180000 loops=1)
   Filter: ((estado)::text = 'Finalizada'::text)
   Rows Removed by Filter: 120000
   Buffers: shared hit=2500
 Planning:
   Buffers: shared hit=12
 Planning Time: 0.054 ms
 Execution Time: 25.935 ms
(8 rows)
```

## 5. El costo del índice

```text
 tabla | indice  | porcentaje_de_la_tabla 
-------+---------+------------------------
 20 MB | 2576 kB |                   12.9
(1 row)
```

El índice ocupa 2576 kB frente a 20 MB de la tabla (12.9 %). Además, cada `INSERT` debe actualizar el índice: cargar 100000 renglones en una tabla que solo tiene la clave primaria tardó **135 ms**, y en la misma tabla con el índice de `idcliente`, **242 ms** (1.79 veces el tiempo). Es el precio de leer más rápido: un índice conviene en las columnas que se filtran con frecuencia y con alta selectividad, no en todas.

## 6. Qué pasa si una carga masiva activa un disparador cien mil veces

El mismo script mide el disparador de auditoría de la práctica (`fn_auditar`, por fila). Una carga de 100000 renglones sin disparador tardó **113 ms** y con el disparador de auditoría **1139 ms**, es decir **10.1 veces** más, y la tabla `auditoria` recibió 100000 filas nuevas. Un disparador por fila es razonable en operaciones de captura (una renta a la vez) y costoso en una carga masiva; en esos casos conviene un disparador por sentencia con tablas de transición, o desactivarlo durante la carga y auditar el lote completo.
