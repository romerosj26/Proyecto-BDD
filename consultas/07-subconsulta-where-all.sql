-- Pregunta: ¿Qué vehículos de renta tienen una tarifa diaria mayor que la de todos los de categoría Estándar?
-- Filas: 4
SELECT vr.idvehiculo, v.marca, v.modelo, vr.categoria, vr.tarifadiaria
FROM vehiculorenta vr
JOIN vehiculo v ON v.idvehiculo = vr.idvehiculo
WHERE vr.tarifadiaria > ALL (SELECT tarifadiaria FROM vehiculorenta WHERE categoria = 'Estándar')
ORDER BY vr.tarifadiaria DESC;
