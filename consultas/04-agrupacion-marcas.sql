-- Pregunta: Entre los vehículos del año 2026 en adelante, ¿qué marcas tienen al menos 40 unidades y cuál es su kilometraje promedio?
-- Filas: 9
SELECT marca, COUNT(*) AS vehiculos, ROUND(AVG(kilometraje), 1) AS km_promedio
FROM vehiculo
WHERE anio >= 2026
GROUP BY marca
HAVING COUNT(*) >= 40
ORDER BY vehiculos DESC, marca;
