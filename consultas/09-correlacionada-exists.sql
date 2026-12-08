-- Pregunta: ¿Qué clientes tienen una renta activa en este momento?
-- Filas: 3
SELECT c.idcliente, c.nombre, c.apellidopaterno
FROM cliente c
WHERE EXISTS (SELECT 1 FROM renta r WHERE r.idcliente = c.idcliente AND r.estado = 'Activa')
ORDER BY c.idcliente;
