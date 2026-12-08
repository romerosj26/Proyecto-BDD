
\set ON_ERROR_STOP on

BEGIN;

INSERT INTO inspeccionrenta (idrenta, tipo, fechahora, kilometraje, nivelcombustible, observaciones)
SELECT r.idrenta, 'Entrega', r.fechahorainicio, v.kilometraje, 100, NULL
FROM renta r
JOIN vehiculo v ON v.idvehiculo = r.idvehiculo
WHERE r.estado IN ('Finalizada', 'Activa')
  AND NOT EXISTS (
      SELECT 1 FROM inspeccionrenta i WHERE i.idrenta = r.idrenta AND i.tipo = 'Entrega'
  )
ORDER BY r.idrenta;

INSERT INTO inspeccionrenta (idrenta, tipo, fechahora, kilometraje, nivelcombustible, observaciones)
SELECT
    r.idrenta,
    'Devolución',
    r.fechahoradevreal,
    v.kilometraje + 60 * GREATEST(1, CEIL(EXTRACT(EPOCH FROM (r.fechahoradevreal - r.fechahorainicio)) / 86400)::INTEGER),
    30 + (r.idrenta * 7) % 61,
    CASE WHEN r.idrenta % 5 = 0 THEN 'Rayón leve en defensa trasera' END
FROM renta r
JOIN vehiculo v ON v.idvehiculo = r.idvehiculo
WHERE r.estado = 'Finalizada'
  AND NOT EXISTS (
      SELECT 1 FROM inspeccionrenta i WHERE i.idrenta = r.idrenta AND i.tipo = 'Devolución'
  )
ORDER BY r.idrenta;

COMMIT;

SELECT tipo, COUNT(*) AS inspecciones FROM inspeccionrenta GROUP BY tipo ORDER BY tipo;
