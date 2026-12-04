-- Pregunta: ¿Qué pares año-color de vehículos existen, del año más reciente al más antiguo y, dentro de cada año, por color?
-- Filas: 31
SELECT DISTINCT anio, color
FROM vehiculo
ORDER BY anio DESC, color ASC;
