-- Pregunta: ¿Qué clientes han gastado en rentas finalizadas más que el gasto promedio por cliente?
-- Filas: 3
SELECT t.idcliente, t.gasto, ROUND(p.promedio, 2) AS promedio_por_cliente
FROM (SELECT idcliente, SUM(importetotal) AS gasto
      FROM renta
      WHERE estado = 'Finalizada'
      GROUP BY idcliente) t
CROSS JOIN (SELECT AVG(gasto) AS promedio
            FROM (SELECT SUM(importetotal) AS gasto
                  FROM renta
                  WHERE estado = 'Finalizada'
                  GROUP BY idcliente) x) p
WHERE t.gasto > p.promedio
ORDER BY t.gasto DESC;
