-- Pregunta: ¿Qué vehículos del catálogo de venta todavía no se han vendido?
-- Algebra: R1 = π idVehiculo, VIN, marca, modelo, precioVenta (vehiculo ⋈ vehiculoVenta)
-- Algebra: R2 = R1 ⟕ detalleVenta
-- Algebra: R3 = π VIN, marca, modelo, precioVenta (σ idVenta = null (R2))
SELECT DISTINCT v.VIN, v.marca, v.modelo, vv.precioVenta
FROM vehiculo v JOIN vehiculoVenta vv ON vv.idVehiculo = v.idVehiculo
LEFT JOIN detalleVenta d ON d.idVehiculo = v.idVehiculo
WHERE d.idVenta IS NULL
ORDER BY marca, modelo;

WITH idiomatica AS (SELECT DISTINCT v.VIN, v.marca, v.modelo, vv.precioVenta
FROM vehiculo v JOIN vehiculoVenta vv ON vv.idVehiculo = v.idVehiculo
LEFT JOIN detalleVenta d ON d.idVehiculo = v.idVehiculo
WHERE d.idVenta IS NULL),
     literal AS (SELECT DISTINCT v.VIN, v.marca, v.modelo, vv.precioVenta
FROM vehiculo v JOIN vehiculoVenta vv ON vv.idVehiculo = v.idVehiculo
WHERE NOT EXISTS (SELECT 1 FROM detalleVenta d WHERE d.idVehiculo = v.idVehiculo))
SELECT 'equivalencia' AS verificacion, count(*) AS filas_distintas FROM (
  (SELECT * FROM idiomatica EXCEPT SELECT * FROM literal)
  UNION ALL
  (SELECT * FROM literal EXCEPT SELECT * FROM idiomatica)) d;
