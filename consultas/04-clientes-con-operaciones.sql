-- Pregunta: ¿Qué clientes han realizado al menos una compra o una renta?
-- Algebra: R1 = π idCliente (venta)
-- Algebra: R2 = π idCliente (renta)
-- Algebra: R3 = R1 ∪ R2
SELECT c.idCliente FROM cliente c
WHERE EXISTS (SELECT 1 FROM venta v WHERE v.idCliente = c.idCliente)
   OR EXISTS (SELECT 1 FROM renta r WHERE r.idCliente = c.idCliente)
ORDER BY idCliente;

WITH idiomatica AS (SELECT c.idCliente FROM cliente c
WHERE EXISTS (SELECT 1 FROM venta v WHERE v.idCliente = c.idCliente)
   OR EXISTS (SELECT 1 FROM renta r WHERE r.idCliente = c.idCliente)),
     literal AS (SELECT idCliente FROM venta UNION SELECT idCliente FROM renta)
SELECT 'equivalencia' AS verificacion, count(*) AS filas_distintas FROM (
  (SELECT * FROM idiomatica EXCEPT SELECT * FROM literal)
  UNION ALL
  (SELECT * FROM literal EXCEPT SELECT * FROM idiomatica)) d;
