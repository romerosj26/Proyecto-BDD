-- Pregunta: ¿Qué clientes han rentado alguna unidad de categoría Premium?
-- Filas: 6
SELECT c.idcliente, c.nombre, c.apellidopaterno
FROM cliente c
WHERE c.idcliente IN (SELECT r.idcliente
                      FROM renta r
                      JOIN vehiculorenta vr ON vr.idvehiculo = r.idvehiculo
                      WHERE vr.categoria = 'Premium')
ORDER BY c.idcliente;
