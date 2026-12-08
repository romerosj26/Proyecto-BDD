-- Pregunta: ¿Qué clientes han rentado pero nunca han comprado un vehículo?
-- Filas: 4
SELECT idcliente FROM renta
EXCEPT
SELECT idcliente FROM venta
ORDER BY idcliente;
