\set ON_ERROR_STOP on
\echo '--- Calculo relacional: traduccion literal de cada expresion frente a la consulta en SQL (ejercicios 1.1 y 1.3) ---'

CREATE TEMP TABLE comparacion (consulta TEXT, expresion TEXT, filas_distintas BIGINT);

WITH trc AS (
    SELECT c.idcliente, c.nombre, c.apellidopaterno FROM cliente c
    WHERE EXISTS (SELECT 1 FROM renta r WHERE r.idcliente = c.idcliente AND r.estado = 'Activa')),
sql AS (
    SELECT DISTINCT c.idcliente, c.nombre, c.apellidopaterno FROM cliente c JOIN renta r ON r.idcliente = c.idcliente WHERE r.estado = 'Activa')
INSERT INTO comparacion SELECT 'C1', 'existe (EXISTS)', COUNT(*) FROM
    ((SELECT * FROM trc EXCEPT SELECT * FROM sql) UNION ALL (SELECT * FROM sql EXCEPT SELECT * FROM trc)) d;

WITH trc AS (
    SELECT c.idcliente FROM cliente c
    WHERE EXISTS (SELECT 1 FROM renta r0 WHERE r0.idcliente = c.idcliente)
      AND NOT EXISTS (SELECT 1 FROM renta r WHERE r.idcliente = c.idcliente AND r.estado <> 'Finalizada')),
sql AS (
    SELECT idcliente FROM renta GROUP BY idcliente HAVING COUNT(*) = COUNT(*) FILTER (WHERE estado = 'Finalizada'))
INSERT INTO comparacion SELECT 'C2', 'para todo (NOT EXISTS ... NOT)', COUNT(*) FROM
    ((SELECT * FROM trc EXCEPT SELECT * FROM sql) UNION ALL (SELECT * FROM sql EXCEPT SELECT * FROM trc)) d;

WITH trc AS (
    SELECT c.idcliente, c.correo FROM cliente c
    WHERE NOT EXISTS (SELECT 1 FROM renta r WHERE r.idcliente = c.idcliente)),
sql AS (
    SELECT c.idcliente, c.correo FROM cliente c LEFT JOIN renta r ON r.idcliente = c.idcliente WHERE r.idrenta IS NULL)
INSERT INTO comparacion SELECT 'C3', 'no existe (NOT EXISTS)', COUNT(*) FROM
    ((SELECT * FROM trc EXCEPT SELECT * FROM sql) UNION ALL (SELECT * FROM sql EXCEPT SELECT * FROM trc)) d;

WITH trc AS (
    SELECT v.vin, v.marca, v.modelo FROM vehiculo v
    WHERE EXISTS (SELECT 1 FROM vehiculoventa p WHERE p.idvehiculo = v.idvehiculo AND p.precioventa > 1000000
                  AND EXISTS (SELECT 1 FROM detalleventa d WHERE d.idvehiculo = v.idvehiculo))),
sql AS (
    SELECT DISTINCT v.vin, v.marca, v.modelo FROM vehiculo v
    JOIN vehiculoventa p ON p.idvehiculo = v.idvehiculo JOIN detalleventa d ON d.idvehiculo = v.idvehiculo WHERE p.precioventa > 1000000)
INSERT INTO comparacion SELECT 'C4', 'existe anidado (dos EXISTS)', COUNT(*) FROM
    ((SELECT * FROM trc EXCEPT SELECT * FROM sql) UNION ALL (SELECT * FROM sql EXCEPT SELECT * FROM trc)) d;

WITH trc AS (
    SELECT c.idcliente FROM cliente c
    WHERE EXISTS (SELECT 1 FROM renta r0 WHERE r0.idcliente = c.idcliente)
      AND NOT EXISTS (SELECT 1 FROM vehiculorenta k
                      WHERE NOT EXISTS (SELECT 1 FROM renta r WHERE r.idcliente = c.idcliente
                                        AND EXISTS (SELECT 1 FROM vehiculorenta vr WHERE vr.idvehiculo = r.idvehiculo AND vr.categoria = k.categoria)))),
sql AS (
    SELECT r.idcliente FROM renta r JOIN vehiculorenta vr ON vr.idvehiculo = r.idvehiculo
    GROUP BY r.idcliente HAVING COUNT(DISTINCT vr.categoria) = (SELECT COUNT(DISTINCT categoria) FROM vehiculorenta)),
algebra AS (
    WITH r1 AS (SELECT DISTINCT r.idcliente, vr.categoria FROM renta r JOIN vehiculorenta vr ON vr.idvehiculo = r.idvehiculo),
         r2 AS (SELECT DISTINCT categoria FROM vehiculorenta)
    SELECT idcliente FROM r1
    EXCEPT
    SELECT idcliente FROM ((SELECT a.idcliente, r2.categoria FROM (SELECT DISTINCT idcliente FROM r1) a, r2) EXCEPT SELECT idcliente, categoria FROM r1) faltantes)
INSERT INTO comparacion SELECT 'C5', 'division: calculo contra SQL', COUNT(*) FROM
    ((SELECT * FROM trc EXCEPT SELECT * FROM sql) UNION ALL (SELECT * FROM sql EXCEPT SELECT * FROM trc)) d
UNION ALL SELECT 'C5', 'division: calculo contra algebra', COUNT(*) FROM
    ((SELECT * FROM trc EXCEPT SELECT * FROM algebra) UNION ALL (SELECT * FROM algebra EXCEPT SELECT * FROM trc)) d;

WITH trc AS (
    SELECT r.idcliente, r.idrenta, r.fechahorainicio, r.estado FROM renta r
    WHERE NOT EXISTS (SELECT 1 FROM renta r2 WHERE r2.idcliente = r.idcliente AND r2.fechahorainicio > r.fechahorainicio)),
sql AS (
    SELECT DISTINCT ON (idcliente) idcliente, idrenta, fechahorainicio, estado FROM renta ORDER BY idcliente, fechahorainicio DESC)
INSERT INTO comparacion SELECT 'I1', 'individual: no existe una mas reciente', COUNT(*) FROM
    ((SELECT * FROM trc EXCEPT SELECT * FROM sql) UNION ALL (SELECT * FROM sql EXCEPT SELECT * FROM trc)) d;

WITH alg AS (
    SELECT DISTINCT ve.idcliente, v.vin, vv.precioventa, d.precioaplicado
    FROM venta ve JOIN detalleventa d ON d.idventa = ve.idventa JOIN vehiculoventa vv ON vv.idvehiculo = d.idvehiculo JOIN vehiculo v ON v.idvehiculo = d.idvehiculo
    WHERE d.precioaplicado < vv.precioventa),
sql AS (
    SELECT c.idcliente, v.vin, vv.precioventa, d.precioaplicado
    FROM detalleventa d JOIN venta ve ON ve.idventa = d.idventa JOIN cliente c ON c.idcliente = ve.idcliente
    JOIN vehiculoventa vv ON vv.idvehiculo = d.idvehiculo JOIN vehiculo v ON v.idvehiculo = d.idvehiculo
    WHERE d.precioaplicado < vv.precioventa)
INSERT INTO comparacion SELECT 'I2', 'individual: algebra contra SQL', COUNT(*) FROM
    ((SELECT * FROM alg EXCEPT SELECT * FROM sql) UNION ALL (SELECT * FROM sql EXCEPT SELECT * FROM alg)) d;

WITH trc AS (
    SELECT r.idrenta FROM renta r
    WHERE EXISTS (SELECT 1 FROM inspeccionrenta e WHERE e.idrenta = r.idrenta AND e.tipo = 'Entrega'
                  AND EXISTS (SELECT 1 FROM inspeccionrenta d WHERE d.idrenta = r.idrenta AND d.tipo = 'Devolución' AND d.nivelcombustible < e.nivelcombustible))),
sql AS (
    SELECT r.idrenta FROM renta r
    JOIN inspeccionrenta e ON e.idrenta = r.idrenta AND e.tipo = 'Entrega'
    JOIN inspeccionrenta d ON d.idrenta = r.idrenta AND d.tipo = 'Devolución'
    WHERE d.nivelcombustible < e.nivelcombustible)
INSERT INTO comparacion SELECT 'I3', 'individual: calculo de tuplas contra SQL', COUNT(*) FROM
    ((SELECT * FROM trc EXCEPT SELECT * FROM sql) UNION ALL (SELECT * FROM sql EXCEPT SELECT * FROM trc)) d;

SELECT consulta, expresion, filas_distintas FROM comparacion ORDER BY consulta, expresion;
DO $$
BEGIN
    IF NOT (SELECT COUNT(*) = 9 AND SUM(filas_distintas) = 0 FROM comparacion) THEN
        RAISE EXCEPTION 'FALLA: una expresion de calculo no devuelve las mismas filas que su consulta SQL';
    END IF;
END $$;
\echo 'OK  las expresiones de calculo y de algebra devuelven las mismas filas que su SQL'
