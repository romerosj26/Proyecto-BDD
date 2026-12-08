-- Pregunta: ¿Qué clientes han terminado todas sus rentas, es decir, todas las que tienen están finalizadas?
-- Filas: 7
SELECT c.idcliente, c.nombre, c.apellidopaterno
FROM cliente c
WHERE EXISTS (SELECT 1 FROM renta r WHERE r.idcliente = c.idcliente)
  AND NOT EXISTS (SELECT 1 FROM renta r
                  WHERE r.idcliente = c.idcliente AND r.estado <> 'Finalizada')
ORDER BY c.idcliente;
