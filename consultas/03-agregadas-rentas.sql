-- Pregunta: De todas las rentas, ¿cuántas hay, cuántas ya tienen devolución real, cuánto suman, cuánto vale la renta más barata y la más cara, y cuánto dura en promedio una renta devuelta?
-- Filas: 1
SELECT COUNT(*) AS rentas,
       COUNT(fechahoradevreal) AS con_devolucion,
       SUM(importetotal) AS suma,
       ROUND(AVG(importetotal), 2) AS promedio,
       MIN(importetotal) AS minimo,
       MAX(importetotal) AS maximo,
       AVG(fechahoradevreal - fechahorainicio) AS duracion_promedio
FROM renta;
