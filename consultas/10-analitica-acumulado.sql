-- Pregunta: ¿Cuánto se vendió cada mes y cuánto llevamos acumulado en el año?
-- Filas: 8
WITH mensual AS (
    SELECT DATE_TRUNC('month', fecha)::DATE AS mes, SUM(importetotal) AS total
    FROM venta
    GROUP BY DATE_TRUNC('month', fecha)
)
SELECT mes, total, SUM(total) OVER (ORDER BY mes) AS acumulado
FROM mensual
ORDER BY mes;
