-- Pregunta: De las rentas finalizadas, ¿qué categorías de vehículo han generado más de 10 000 pesos y cuántas rentas aportaron?
-- Filas: 3
SELECT vr.categoria, COUNT(*) AS rentas, SUM(r.importetotal) AS ingreso
FROM renta r
JOIN vehiculorenta vr ON vr.idvehiculo = r.idvehiculo
WHERE r.estado = 'Finalizada'
GROUP BY vr.categoria
HAVING SUM(r.importetotal) > 10000
ORDER BY ingreso DESC;
