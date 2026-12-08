-- Pregunta: ¿Cuántas rentas tiene cada cliente, incluidos los que nunca han rentado?
-- Filas: 18
SELECT c.idcliente, c.correo, COUNT(r.idrenta) AS rentas
FROM cliente c
LEFT JOIN renta r ON r.idcliente = c.idcliente
GROUP BY c.idcliente, c.correo
ORDER BY rentas DESC, c.idcliente;
