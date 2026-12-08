-- Pregunta: Para los clientes con más de una renta no cancelada, ¿cuántos días pasaron desde su renta anterior?
-- Filas: 2
WITH ordenadas AS (
    SELECT idcliente, idrenta, fechahorainicio,
           LAG(fechahorainicio) OVER (PARTITION BY idcliente ORDER BY fechahorainicio) AS anterior,
           ROW_NUMBER() OVER (PARTITION BY idcliente ORDER BY fechahorainicio) AS numero
    FROM renta
    WHERE estado <> 'Cancelada'
)
SELECT idcliente, idrenta, numero,
       ROUND(EXTRACT(EPOCH FROM (fechahorainicio - anterior)) / 86400, 1) AS dias_desde_anterior
FROM ordenadas
WHERE numero > 1
ORDER BY idcliente, numero;
