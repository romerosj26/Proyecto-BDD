-- Pregunta: ¿Qué clientes han rentado y también han comprado vehículos?
-- Algebra: R1 = π idCliente (renta)
-- Algebra: R2 = π idCliente (venta)
-- Algebra: R3 = R1 ∩ R2
SELECT DISTINCT r.idCliente FROM renta r
WHERE r.idCliente IN (SELECT idCliente FROM venta)
ORDER BY idCliente;

WITH idiomatica AS (SELECT DISTINCT r.idCliente FROM renta r
WHERE r.idCliente IN (SELECT idCliente FROM venta)),
     literal AS (SELECT idCliente FROM renta INTERSECT SELECT idCliente FROM venta)
SELECT 'equivalencia' AS verificacion, count(*) AS filas_distintas FROM (
  (SELECT * FROM idiomatica EXCEPT SELECT * FROM literal)
  UNION ALL
  (SELECT * FROM literal EXCEPT SELECT * FROM idiomatica)) d;
