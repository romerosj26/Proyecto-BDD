-- Pregunta: ¿Qué vehículos en venta cuestan entre 400 000 y 1 000 000 pesos y son de Ford, Toyota, Nissan o Kia?
-- Filas: 2
SELECT v.vin, v.marca, v.modelo, vv.precioventa
FROM vehiculo v
JOIN vehiculoventa vv ON vv.idvehiculo = v.idvehiculo
WHERE vv.precioventa BETWEEN 400000 AND 1000000
  AND v.marca IN ('Ford', 'Toyota', 'Nissan', 'Kia')
ORDER BY vv.precioventa DESC, v.vin;
