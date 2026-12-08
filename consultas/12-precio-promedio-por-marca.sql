-- Pregunta: ¿Cuál es el precio de venta promedio y cuántas unidades hay por marca en el catálogo de venta?
-- Algebra: R1 = vehiculo ⋈ vehiculoVenta
-- Algebra: R2 = γ marca; avg(precioVenta) -> precioPromedio, count(idVehiculo) -> unidades (R1)
SELECT v.marca, round(avg(vv.precioVenta), 2) AS precioPromedio, count(v.idVehiculo) AS unidades
FROM vehiculo v JOIN vehiculoVenta vv ON vv.idVehiculo = v.idVehiculo
GROUP BY v.marca
ORDER BY marca;

WITH idiomatica AS (SELECT v.marca, round(avg(vv.precioVenta), 2) AS precioPromedio, count(v.idVehiculo) AS unidades
FROM vehiculo v JOIN vehiculoVenta vv ON vv.idVehiculo = v.idVehiculo
GROUP BY v.marca),
     literal AS (SELECT DISTINCT v.marca,
       round((SELECT avg(b.precioVenta) FROM vehiculo a JOIN vehiculoVenta b ON a.idVehiculo = b.idVehiculo WHERE a.marca = v.marca), 2),
       (SELECT count(*) FROM vehiculo a JOIN vehiculoVenta b ON a.idVehiculo = b.idVehiculo WHERE a.marca = v.marca)
FROM vehiculo v JOIN vehiculoVenta vv ON vv.idVehiculo = v.idVehiculo)
SELECT 'equivalencia' AS verificacion, count(*) AS filas_distintas FROM (
  (SELECT * FROM idiomatica EXCEPT SELECT * FROM literal)
  UNION ALL
  (SELECT * FROM literal EXCEPT SELECT * FROM idiomatica)) d;
