-- Pregunta: ¿Qué pares de rentas de un mismo vehículo son consecutivas, es decir, la segunda inicia después de la devolución prevista de la primera?
-- Algebra: R1 = ρ a (renta)
-- Algebra: R2 = ρ b (renta)
-- Algebra: R3 = R1 ⋈ a.idVehiculo = b.idVehiculo ∧ b.fechaHoraInicio > a.fechaHoraDevPrevista R2
-- Algebra: R4 = π a.idRenta, b.idRenta, a.idVehiculo (R3)
SELECT DISTINCT a.idRenta AS idRenta_a, b.idRenta AS idRenta_b, a.idVehiculo
FROM renta a JOIN renta b
  ON a.idVehiculo = b.idVehiculo AND b.fechaHoraInicio > a.fechaHoraDevPrevista
ORDER BY idVehiculo, idRenta_a;

WITH idiomatica AS (SELECT DISTINCT a.idRenta AS idRenta_a, b.idRenta AS idRenta_b, a.idVehiculo
FROM renta a JOIN renta b
  ON a.idVehiculo = b.idVehiculo AND b.fechaHoraInicio > a.fechaHoraDevPrevista),
     literal AS (SELECT DISTINCT a.idRenta, b.idRenta, a.idVehiculo
FROM renta a, renta b
WHERE a.idVehiculo = b.idVehiculo AND b.fechaHoraInicio > a.fechaHoraDevPrevista)
SELECT 'equivalencia' AS verificacion, count(*) AS filas_distintas FROM (
  (SELECT * FROM idiomatica EXCEPT SELECT * FROM literal)
  UNION ALL
  (SELECT * FROM literal EXCEPT SELECT * FROM idiomatica)) d;
