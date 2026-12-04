-- Pregunta: ¿Qué clientes nunca han rentado un vehículo?
-- Filas: 5
SELECT c.idcliente, c.nombre, c.apellidopaterno
FROM cliente c
WHERE NOT EXISTS (SELECT 1 FROM renta r WHERE r.idcliente = c.idcliente)
ORDER BY c.idcliente;
