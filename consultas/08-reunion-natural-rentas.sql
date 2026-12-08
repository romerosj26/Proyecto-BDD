-- Pregunta: ¿Qué cliente rentó qué vehículo y en qué estado quedó la renta?
-- Algebra: R1 = cliente ⋈ renta
-- Algebra: R2 = R1 ⋈ vehiculo
-- Algebra: R3 = π nombre, apellidoPaterno, marca, modelo, estado (R2)
SELECT DISTINCT c.nombre, c.apellidoPaterno, v.marca, v.modelo, r.estado
FROM cliente c JOIN renta r ON r.idCliente = c.idCliente
JOIN vehiculo v ON v.idVehiculo = r.idVehiculo
ORDER BY apellidoPaterno, nombre, marca, modelo;

WITH idiomatica AS (SELECT DISTINCT c.nombre, c.apellidoPaterno, v.marca, v.modelo, r.estado
FROM cliente c JOIN renta r ON r.idCliente = c.idCliente
JOIN vehiculo v ON v.idVehiculo = r.idVehiculo),
     literal AS (WITH r1 AS (SELECT c.*, r.idRenta, r.idEmpleado, r.idVehiculo, r.fechaHoraInicio, r.fechaHoraDevPrevista,
                      r.fechaHoraDevReal, r.tarifaAplicada, r.importeTotal, r.estado
               FROM cliente c, renta r WHERE c.idCliente = r.idCliente),
     r2 AS (SELECT r1.*, v.marca, v.modelo FROM r1, vehiculo v WHERE r1.idVehiculo = v.idVehiculo)
SELECT DISTINCT nombre, apellidoPaterno, marca, modelo, estado FROM r2)
SELECT 'equivalencia' AS verificacion, count(*) AS filas_distintas FROM (
  (SELECT * FROM idiomatica EXCEPT SELECT * FROM literal)
  UNION ALL
  (SELECT * FROM literal EXCEPT SELECT * FROM idiomatica)) d;
