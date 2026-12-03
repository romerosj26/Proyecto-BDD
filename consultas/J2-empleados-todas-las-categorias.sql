-- Pregunta: ¿Qué empleados han gestionado rentas de todas las categorías de vehículo de renta?
-- Algebra: R1 = π idEmpleado, categoria (renta ⋈ vehiculoRenta)
-- Algebra: R2 = π categoria (vehiculoRenta)
-- Algebra: R3 = R1 ÷ R2
SELECT e.idEmpleado FROM empleado e
WHERE NOT EXISTS (
  SELECT 1 FROM (SELECT DISTINCT categoria FROM vehiculoRenta) k
  WHERE NOT EXISTS (
    SELECT 1 FROM renta r JOIN vehiculoRenta vr ON vr.idVehiculo = r.idVehiculo
    WHERE r.idEmpleado = e.idEmpleado AND vr.categoria = k.categoria))
  AND EXISTS (SELECT 1 FROM renta r WHERE r.idEmpleado = e.idEmpleado)
ORDER BY idEmpleado;

WITH idiomatica AS (SELECT e.idEmpleado FROM empleado e
WHERE NOT EXISTS (
  SELECT 1 FROM (SELECT DISTINCT categoria FROM vehiculoRenta) k
  WHERE NOT EXISTS (
    SELECT 1 FROM renta r JOIN vehiculoRenta vr ON vr.idVehiculo = r.idVehiculo
    WHERE r.idEmpleado = e.idEmpleado AND vr.categoria = k.categoria))
  AND EXISTS (SELECT 1 FROM renta r WHERE r.idEmpleado = e.idEmpleado)),
     literal AS (WITH r1 AS (SELECT DISTINCT r.idEmpleado, vr.categoria FROM renta r JOIN vehiculoRenta vr ON vr.idVehiculo = r.idVehiculo),
     r2 AS (SELECT DISTINCT categoria FROM vehiculoRenta)
SELECT idEmpleado FROM r1
EXCEPT
SELECT idEmpleado FROM ((SELECT a.idEmpleado, r2.categoria FROM (SELECT DISTINCT idEmpleado FROM r1) a, r2)
                         EXCEPT SELECT idEmpleado, categoria FROM r1) faltantes)
SELECT 'equivalencia' AS verificacion, count(*) AS filas_distintas FROM (
  (SELECT * FROM idiomatica EXCEPT SELECT * FROM literal)
  UNION ALL
  (SELECT * FROM literal EXCEPT SELECT * FROM idiomatica)) d;
