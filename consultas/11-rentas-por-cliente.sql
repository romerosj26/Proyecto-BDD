-- Pregunta: ¿Cuántas rentas ha hecho cada cliente y cuánto ha pagado en total por ellas?
-- Algebra: R1 = γ idCliente; count(idRenta) -> numRentas, sum(importeTotal) -> totalRentas (renta)
SELECT idCliente, count(idRenta) AS numRentas, sum(importeTotal) AS totalRentas
FROM renta GROUP BY idCliente
ORDER BY idCliente;

WITH idiomatica AS (SELECT idCliente, count(idRenta) AS numRentas, sum(importeTotal) AS totalRentas
FROM renta GROUP BY idCliente),
     literal AS (SELECT DISTINCT r.idCliente,
       (SELECT count(*) FROM renta x WHERE x.idCliente = r.idCliente),
       (SELECT sum(x.importeTotal) FROM renta x WHERE x.idCliente = r.idCliente)
FROM renta r)
SELECT 'equivalencia' AS verificacion, count(*) AS filas_distintas FROM (
  (SELECT * FROM idiomatica EXCEPT SELECT * FROM literal)
  UNION ALL
  (SELECT * FROM literal EXCEPT SELECT * FROM idiomatica)) d;
