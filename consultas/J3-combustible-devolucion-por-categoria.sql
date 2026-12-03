-- Pregunta: ¿Con qué nivel promedio de combustible se devuelven los vehículos de cada categoría de renta?
-- Algebra: R1 = σ tipo = 'Devolución' (inspeccionRenta)
-- Algebra: R2 = R1 ⋈ renta ⋈ vehiculoRenta
-- Algebra: R3 = γ categoria; avg(nivelCombustible) -> combustiblePromedio, count(idInspeccion) -> devoluciones (R2)
SELECT vr.categoria, round(avg(i.nivelCombustible), 2) AS combustiblePromedio, count(i.idInspeccion) AS devoluciones
FROM inspeccionRenta i JOIN renta r ON r.idRenta = i.idRenta
JOIN vehiculoRenta vr ON vr.idVehiculo = r.idVehiculo
WHERE i.tipo = 'Devolución' GROUP BY vr.categoria
ORDER BY categoria;

WITH idiomatica AS (SELECT vr.categoria, round(avg(i.nivelCombustible), 2) AS combustiblePromedio, count(i.idInspeccion) AS devoluciones
FROM inspeccionRenta i JOIN renta r ON r.idRenta = i.idRenta
JOIN vehiculoRenta vr ON vr.idVehiculo = r.idVehiculo
WHERE i.tipo = 'Devolución' GROUP BY vr.categoria),
     literal AS (SELECT DISTINCT vr.categoria,
  round((SELECT avg(x.nivelCombustible) FROM inspeccionRenta x JOIN renta y ON y.idRenta = x.idRenta
         JOIN vehiculoRenta z ON z.idVehiculo = y.idVehiculo WHERE x.tipo = 'Devolución' AND z.categoria = vr.categoria), 2),
  (SELECT count(*) FROM inspeccionRenta x JOIN renta y ON y.idRenta = x.idRenta
         JOIN vehiculoRenta z ON z.idVehiculo = y.idVehiculo WHERE x.tipo = 'Devolución' AND z.categoria = vr.categoria)
FROM inspeccionRenta i JOIN renta r ON r.idRenta = i.idRenta JOIN vehiculoRenta vr ON vr.idVehiculo = r.idVehiculo
WHERE i.tipo = 'Devolución')
SELECT 'equivalencia' AS verificacion, count(*) AS filas_distintas FROM (
  (SELECT * FROM idiomatica EXCEPT SELECT * FROM literal)
  UNION ALL
  (SELECT * FROM literal EXCEPT SELECT * FROM idiomatica)) d;
