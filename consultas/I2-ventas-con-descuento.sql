-- Pregunta: ¿Qué unidades se vendieron por menos de su precio de oferta y a qué cliente?
-- Filas: 10
SELECT c.idcliente, v.vin, vv.precioventa AS oferta, d.precioaplicado AS vendido
FROM detalleventa d
JOIN venta ve ON ve.idventa = d.idventa
JOIN cliente c ON c.idcliente = ve.idcliente
JOIN vehiculoventa vv ON vv.idvehiculo = d.idvehiculo
JOIN vehiculo v ON v.idvehiculo = d.idvehiculo
WHERE d.precioaplicado < vv.precioventa
ORDER BY v.vin;
