-- Pregunta: ¿Qué vehículos de venta se han vendido y cuáles siguen sin vender?
-- Filas: 16
SELECT v.vin, v.marca, v.modelo, vv.precioventa, d.idventa
FROM vehiculoventa vv
JOIN vehiculo v ON v.idvehiculo = vv.idvehiculo
LEFT JOIN detalleventa d ON d.idvehiculo = vv.idvehiculo
ORDER BY d.idventa NULLS LAST, v.vin;
