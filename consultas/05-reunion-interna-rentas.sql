-- Pregunta: ¿Quién rentó qué? Para cada renta, el cliente, el empleado que la atendió, el vehículo y su categoría.
-- Filas: 22
SELECT r.idrenta,
       c.nombre || ' ' || c.apellidopaterno AS cliente,
       e.numeroempleado,
       v.marca || ' ' || v.modelo AS vehiculo,
       vr.categoria,
       r.estado
FROM renta r
JOIN cliente c ON c.idcliente = r.idcliente
JOIN empleado e ON e.idempleado = r.idempleado
JOIN vehiculo v ON v.idvehiculo = r.idvehiculo
JOIN vehiculorenta vr ON vr.idvehiculo = v.idvehiculo
ORDER BY r.idrenta;
