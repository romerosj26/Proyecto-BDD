-- Pregunta: ¿Cómo se ordenan las marcas por número de vehículos, y cómo se numeran los empates?
-- Filas: 41
WITH conteo AS (
    SELECT marca, COUNT(*) AS vehiculos
    FROM vehiculo
    GROUP BY marca
)
SELECT marca, vehiculos,
       RANK() OVER (ORDER BY vehiculos DESC) AS lugar,
       DENSE_RANK() OVER (ORDER BY vehiculos DESC) AS lugar_denso
FROM conteo
ORDER BY vehiculos DESC, marca;
