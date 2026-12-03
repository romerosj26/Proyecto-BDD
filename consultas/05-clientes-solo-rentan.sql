-- Pregunta: ¿Qué clientes han rentado un vehículo pero nunca han comprado uno?
-- Algebra: R1 = π idCliente (renta)
-- Algebra: R2 = π idCliente (venta)
-- Algebra: R3 = R1 - R2
SELECT DISTINCT r.idCliente FROM renta r
WHERE NOT EXISTS (SELECT 1 FROM venta v WHERE v.idCliente = r.idCliente)
ORDER BY idCliente;

WITH idiomatica AS (SELECT DISTINCT r.idCliente FROM renta r
WHERE NOT EXISTS (SELECT 1 FROM venta v WHERE v.idCliente = r.idCliente)),
     literal AS (SELECT idCliente FROM renta EXCEPT SELECT idCliente FROM venta)
SELECT 'equivalencia' AS verificacion, count(*) AS filas_distintas FROM (
  (SELECT * FROM idiomatica EXCEPT SELECT * FROM literal)
  UNION ALL
  (SELECT * FROM literal EXCEPT SELECT * FROM idiomatica)) d;
