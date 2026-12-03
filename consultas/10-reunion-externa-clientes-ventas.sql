-- Pregunta: ¿Qué compras ha hecho cada cliente, incluyendo a los clientes que todavía no han comprado nada?
-- Algebra: R1 = cliente ⟕ venta
-- Algebra: R2 = π idCliente, nombre, apellidoPaterno, idVenta, importeTotal (R1)
SELECT DISTINCT c.idCliente, c.nombre, c.apellidoPaterno, v.idVenta, v.importeTotal
FROM cliente c LEFT JOIN venta v ON v.idCliente = c.idCliente
ORDER BY idCliente, idVenta;

WITH idiomatica AS (SELECT DISTINCT c.idCliente, c.nombre, c.apellidoPaterno, v.idVenta, v.importeTotal
FROM cliente c LEFT JOIN venta v ON v.idCliente = c.idCliente),
     literal AS (WITH r1 AS (SELECT c.idCliente, c.nombre, c.apellidoPaterno, v.idVenta, v.importeTotal
             FROM cliente c JOIN venta v ON v.idCliente = c.idCliente
             UNION
             SELECT c.idCliente, c.nombre, c.apellidoPaterno, NULL::int, NULL::numeric
             FROM cliente c WHERE c.idCliente NOT IN (SELECT idCliente FROM venta))
SELECT DISTINCT idCliente, nombre, apellidoPaterno, idVenta, importeTotal FROM r1)
SELECT 'equivalencia' AS verificacion, count(*) AS filas_distintas FROM (
  (SELECT * FROM idiomatica EXCEPT SELECT * FROM literal)
  UNION ALL
  (SELECT * FROM literal EXCEPT SELECT * FROM idiomatica)) d;
