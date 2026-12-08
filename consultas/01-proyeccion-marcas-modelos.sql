-- Pregunta: ¿Qué combinaciones de marca y modelo existen en el inventario, sin repetir y en orden alfabético?
-- Filas: 404
SELECT DISTINCT marca, modelo
FROM vehiculo
ORDER BY marca, modelo;
