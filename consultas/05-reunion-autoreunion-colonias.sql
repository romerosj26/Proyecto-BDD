-- Pregunta: ¿Qué pares de clientes viven en la misma colonia?
-- Filas: 10
SELECT a.colonia, a.idcliente AS cliente_a, b.idcliente AS cliente_b
FROM cliente a
JOIN cliente b ON a.colonia = b.colonia AND a.idcliente < b.idcliente
ORDER BY a.colonia, a.idcliente, b.idcliente;
