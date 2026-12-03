-- Pregunta: ¿Qué rentas finalizadas tuvieron un importe total mayor a 10,000 pesos?
-- Algebra: R1 = σ estado = 'Finalizada' ∧ importeTotal > 10000 (renta)
-- Algebra: R2 = π idRenta, idCliente, importeTotal (R1)
SELECT DISTINCT idRenta, idCliente, importeTotal FROM renta WHERE estado = 'Finalizada' AND importeTotal > 10000
ORDER BY idRenta;

WITH idiomatica AS (SELECT DISTINCT idRenta, idCliente, importeTotal FROM renta WHERE estado = 'Finalizada' AND importeTotal > 10000),
     literal AS (WITH r1 AS (SELECT * FROM renta WHERE estado = 'Finalizada' AND importeTotal > 10000)
SELECT DISTINCT idRenta, idCliente, importeTotal FROM r1)
SELECT 'equivalencia' AS verificacion, count(*) AS filas_distintas FROM (
  (SELECT * FROM idiomatica EXCEPT SELECT * FROM literal)
  UNION ALL
  (SELECT * FROM literal EXCEPT SELECT * FROM idiomatica)) d;
