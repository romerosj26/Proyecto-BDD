-- Pregunta: ¿Qué clientes tienen dos o más rentas que no fueron canceladas y cuánto han pagado en total?
-- Filas: 1
SELECT idcliente, COUNT(*) AS rentas, SUM(importetotal) AS total
FROM renta
WHERE estado <> 'Cancelada'
GROUP BY idcliente
HAVING COUNT(*) >= 2
ORDER BY idcliente;
