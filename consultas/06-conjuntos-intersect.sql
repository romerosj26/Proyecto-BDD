-- Pregunta: ¿Qué clientes han rentado y también han comprado?
-- Filas: 9
SELECT idcliente FROM renta
INTERSECT
SELECT idcliente FROM venta
ORDER BY idcliente;
