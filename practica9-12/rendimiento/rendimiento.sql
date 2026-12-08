\set ON_ERROR_STOP on
\timing off
SET client_min_messages = warning;
SET max_parallel_workers_per_gather = 0;

DROP TABLE IF EXISTS renta_simulada, renta_simulada_sin_indice, prueba_auditada, prueba_sin_disparador;

SELECT version();

CREATE TABLE renta_simulada (
    idrenta BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    idcliente INT NOT NULL,
    idvehiculo INT NOT NULL,
    fechahorainicio TIMESTAMP NOT NULL,
    importetotal NUMERIC(10, 2) NOT NULL,
    estado VARCHAR(12) NOT NULL
);

INSERT INTO renta_simulada (idcliente, idvehiculo, fechahorainicio, importetotal, estado)
SELECT 1 + (g::BIGINT * 7919) % 20000,
       (SELECT idvehiculo FROM vehiculorenta ORDER BY idvehiculo OFFSET (g % 12) LIMIT 1),
       TIMESTAMP '2024-01-01' + (g * INTERVAL '157 seconds'),
       ROUND((1000 + (g * 37) % 9000)::NUMERIC, 2),
       (ARRAY['Finalizada', 'Finalizada', 'Finalizada', 'Cancelada', 'Activa'])[1 + g % 5]
FROM generate_series(1, 300000) g;

ANALYZE renta_simulada;
SELECT COUNT(*) AS renglones FROM renta_simulada;

\echo '=== 1. Plan antes del indice ==='
EXPLAIN (ANALYZE, BUFFERS, COSTS OFF)
SELECT idrenta, fechahorainicio, importetotal FROM renta_simulada WHERE idcliente = 12345;

CREATE INDEX ix_renta_simulada_cliente ON renta_simulada (idcliente);
ANALYZE renta_simulada;

\echo '=== 2. Plan despues del indice ==='
EXPLAIN (ANALYZE, BUFFERS, COSTS OFF)
SELECT idrenta, fechahorainicio, importetotal FROM renta_simulada WHERE idcliente = 12345;

\echo '=== 3. Consulta que no aprovecha el indice (expresion sobre la columna) ==='
EXPLAIN (ANALYZE, BUFFERS, COSTS OFF)
SELECT idrenta, fechahorainicio, importetotal FROM renta_simulada WHERE idcliente::TEXT LIKE '%345';

\echo '=== 3b. Consulta con condicion poco selectiva (60 por ciento de las filas) ==='
EXPLAIN (ANALYZE, BUFFERS, COSTS OFF)
SELECT idrenta, importetotal FROM renta_simulada WHERE estado = 'Finalizada';

\echo '=== 4. Costo del indice ==='
SELECT pg_size_pretty(pg_relation_size('renta_simulada')) AS tabla,
       pg_size_pretty(pg_relation_size('ix_renta_simulada_cliente')) AS indice,
       ROUND(100.0 * pg_relation_size('ix_renta_simulada_cliente') / pg_relation_size('renta_simulada'), 1) AS porcentaje_de_la_tabla;

CREATE TABLE renta_simulada_sin_indice (LIKE renta_simulada INCLUDING DEFAULTS);
ALTER TABLE renta_simulada_sin_indice ADD PRIMARY KEY (idrenta);

DO $$
DECLARE
    t0 TIMESTAMPTZ;
    t_sin NUMERIC;
    t_con NUMERIC;
BEGIN
    t0 := clock_timestamp();
    INSERT INTO renta_simulada_sin_indice (idrenta, idcliente, idvehiculo, fechahorainicio, importetotal, estado)
    SELECT 1000000 + g, 1 + (g::BIGINT * 7919) % 20000, 1, TIMESTAMP '2026-01-01' + g * INTERVAL '31 seconds', 1500, 'Finalizada'
    FROM generate_series(1, 100000) g;
    t_sin := EXTRACT(EPOCH FROM clock_timestamp() - t0) * 1000;

    t0 := clock_timestamp();
    INSERT INTO renta_simulada (idrenta, idcliente, idvehiculo, fechahorainicio, importetotal, estado) OVERRIDING SYSTEM VALUE
    SELECT 2000000 + g, 1 + (g::BIGINT * 7919) % 20000, 1, TIMESTAMP '2026-01-01' + g * INTERVAL '31 seconds', 1500, 'Finalizada'
    FROM generate_series(1, 100000) g;
    t_con := EXTRACT(EPOCH FROM clock_timestamp() - t0) * 1000;

    RAISE WARNING 'INSERT de 100000 filas sin el indice de idcliente (solo clave primaria): % ms; con el indice: % ms; veces mas lento: %',
        ROUND(t_sin), ROUND(t_con), ROUND(t_con / t_sin, 2);
END $$;

\echo '=== 5. Costo de un disparador por fila en una carga masiva ==='
CREATE TABLE prueba_auditada (idrenta INT PRIMARY KEY, idcliente INT, importetotal NUMERIC);
CREATE TABLE prueba_sin_disparador (idrenta INT PRIMARY KEY, idcliente INT, importetotal NUMERIC);
CREATE TRIGGER trg_prueba AFTER INSERT ON prueba_auditada FOR EACH ROW EXECUTE FUNCTION fn_auditar('idrenta');

DO $$
DECLARE
    t0 TIMESTAMPTZ;
    t_sin NUMERIC;
    t_con NUMERIC;
    v_antes BIGINT := (SELECT COUNT(*) FROM auditoria);
BEGIN
    t0 := clock_timestamp();
    INSERT INTO prueba_sin_disparador SELECT g, g % 22, 1000 FROM generate_series(1, 100000) g;
    t_sin := EXTRACT(EPOCH FROM clock_timestamp() - t0) * 1000;

    t0 := clock_timestamp();
    INSERT INTO prueba_auditada SELECT g, g % 22, 1000 FROM generate_series(1, 100000) g;
    t_con := EXTRACT(EPOCH FROM clock_timestamp() - t0) * 1000;

    RAISE WARNING 'INSERT de 100000 filas sin disparador: % ms; con disparador de auditoria por fila: % ms; veces mas lento: %; filas nuevas en auditoria: %',
        ROUND(t_sin), ROUND(t_con), ROUND(t_con / t_sin, 1), (SELECT COUNT(*) FROM auditoria) - v_antes;
END $$;

DELETE FROM auditoria WHERE tabla = 'prueba_auditada';
DROP TABLE renta_simulada, renta_simulada_sin_indice, prueba_auditada, prueba_sin_disparador;
