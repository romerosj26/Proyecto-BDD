-- Pregunta: ¿Qué clientes han rentado vehículos de todas las categorías de renta que existen?
-- Algebra: R1 = π idCliente, categoria (renta ⋈ vehiculoRenta)
-- Algebra: R2 = π categoria (vehiculoRenta)
-- Algebra: R3 = R1 ÷ R2
SELECT c.idCliente FROM cliente c
WHERE NOT EXISTS (
  SELECT 1 FROM (SELECT DISTINCT categoria FROM vehiculoRenta) k
  WHERE NOT EXISTS (
    SELECT 1 FROM renta r JOIN vehiculoRenta vr ON vr.idVehiculo = r.idVehiculo
    WHERE r.idCliente = c.idCliente AND vr.categoria = k.categoria))
  AND EXISTS (SELECT 1 FROM renta r WHERE r.idCliente = c.idCliente)
ORDER BY idCliente;

WITH idiomatica AS (SELECT c.idCliente FROM cliente c
WHERE NOT EXISTS (
  SELECT 1 FROM (SELECT DISTINCT categoria FROM vehiculoRenta) k
  WHERE NOT EXISTS (
    SELECT 1 FROM renta r JOIN vehiculoRenta vr ON vr.idVehiculo = r.idVehiculo
    WHERE r.idCliente = c.idCliente AND vr.categoria = k.categoria))
  AND EXISTS (SELECT 1 FROM renta r WHERE r.idCliente = c.idCliente)),
     literal AS (WITH r1 AS (SELECT DISTINCT r.idCliente, vr.categoria FROM renta r JOIN vehiculoRenta vr ON vr.idVehiculo = r.idVehiculo),
     r2 AS (SELECT DISTINCT categoria FROM vehiculoRenta)
SELECT idCliente FROM r1
EXCEPT
SELECT idCliente FROM ((SELECT a.idCliente, r2.categoria FROM (SELECT DISTINCT idCliente FROM r1) a, r2)
                        EXCEPT SELECT idCliente, categoria FROM r1) faltantes)
SELECT 'equivalencia' AS verificacion, count(*) AS filas_distintas FROM (
  (SELECT * FROM idiomatica EXCEPT SELECT * FROM literal)
  UNION ALL
  (SELECT * FROM literal EXCEPT SELECT * FROM idiomatica)) d;
