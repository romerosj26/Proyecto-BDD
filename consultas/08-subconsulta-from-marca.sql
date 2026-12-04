-- Pregunta: ¿Qué marca tiene el mayor kilometraje promedio en el inventario? (si hay empate, todas las empatadas)
-- Filas: 1
SELECT m.marca, ROUND(m.km_promedio, 1) AS km_promedio
FROM (SELECT marca, AVG(kilometraje) AS km_promedio
      FROM vehiculo
      GROUP BY marca) m
WHERE m.km_promedio = (SELECT MAX(km_promedio)
                       FROM (SELECT AVG(kilometraje) AS km_promedio
                             FROM vehiculo
                             GROUP BY marca) z)
ORDER BY m.marca;
