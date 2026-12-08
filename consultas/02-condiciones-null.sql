-- Pregunta: ¿Qué clientes no tienen apellido materno registrado?
-- Filas: 3
SELECT idcliente, nombre, apellidopaterno
FROM cliente
WHERE apellidomaterno IS NULL
ORDER BY idcliente;
