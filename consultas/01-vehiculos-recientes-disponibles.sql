-- Pregunta: ¿Qué vehículos del catálogo de venta son modelo 2026 o posterior y cuestan menos de 600,000 pesos?
-- Algebra: R1 = vehiculo ⋈ vehiculoVenta
-- Algebra: R2 = σ anio >= 2026 ∧ precioVenta < 600000 (R1)
-- Algebra: R3 = π VIN, marca, modelo, anio, precioVenta, estadoInventario (R2)
SELECT DISTINCT v.VIN, v.marca, v.modelo, v.anio, vv.precioVenta, v.estadoInventario
FROM vehiculo v JOIN vehiculoVenta vv ON vv.idVehiculo = v.idVehiculo
WHERE v.anio >= 2026 AND vv.precioVenta < 600000
ORDER BY marca, modelo, VIN;

WITH idiomatica AS (SELECT DISTINCT v.VIN, v.marca, v.modelo, v.anio, vv.precioVenta, v.estadoInventario
FROM vehiculo v JOIN vehiculoVenta vv ON vv.idVehiculo = v.idVehiculo
WHERE v.anio >= 2026 AND vv.precioVenta < 600000),
     literal AS (WITH r1 AS (SELECT v.*, vv.precioVenta, vv.condicion FROM vehiculo v, vehiculoVenta vv WHERE v.idVehiculo = vv.idVehiculo),
     r2 AS (SELECT * FROM r1 WHERE anio >= 2026 AND precioVenta < 600000)
SELECT DISTINCT VIN, marca, modelo, anio, precioVenta, estadoInventario FROM r2)
SELECT 'equivalencia' AS verificacion, count(*) AS filas_distintas FROM (
  (SELECT * FROM idiomatica EXCEPT SELECT * FROM literal)
  UNION ALL
  (SELECT * FROM literal EXCEPT SELECT * FROM idiomatica)) d;
