-- Pregunta: ¿Cuál fue la renta más reciente de cada cliente que ha rentado, y en qué estado quedó?
-- Filas: 17
SELECT r.idcliente, r.idrenta, r.fechahorainicio, r.estado
FROM renta r
WHERE NOT EXISTS (SELECT 1
                  FROM renta r2
                  WHERE r2.idcliente = r.idcliente AND r2.fechahorainicio > r.fechahorainicio)
ORDER BY r.idcliente;
