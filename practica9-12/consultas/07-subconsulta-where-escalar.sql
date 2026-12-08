-- Pregunta: ¿Qué vehículos en venta cuestan más que el precio promedio de todas las ofertas?
-- Filas: 5
SELECT v.vin, v.marca, v.modelo, vv.precioventa
FROM vehiculoventa vv
JOIN vehiculo v ON v.idvehiculo = vv.idvehiculo
WHERE vv.precioventa > (SELECT AVG(precioventa) FROM vehiculoventa)
ORDER BY vv.precioventa DESC;
