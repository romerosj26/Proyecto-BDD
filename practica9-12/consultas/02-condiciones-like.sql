-- Pregunta: ¿Qué vehículos de marcas que empiezan con «M» tienen «SUV» en el nombre del modelo?
-- Filas: 2
SELECT idvehiculo, marca, modelo, anio
FROM vehiculo
WHERE marca LIKE 'M%' AND modelo LIKE '%SUV%'
ORDER BY marca, modelo, idvehiculo;
