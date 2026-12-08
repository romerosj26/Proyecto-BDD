
\set ON_ERROR_STOP on

BEGIN;

CREATE TEMP TABLE staging_oferta_venta (
    vin TEXT,
    precioventa TEXT,
    condicion TEXT
) ON COMMIT DROP;

\copy staging_oferta_venta FROM '/tmp/ofertas_venta.csv' WITH (FORMAT CSV, HEADER TRUE, ENCODING 'UTF8');

DO $$
BEGIN
    IF EXISTS (
        SELECT 1
        FROM staging_oferta_venta
        WHERE
            vin IS NULL OR LENGTH(TRIM(vin)) <> 17
            OR precioventa !~ '^[0-9]{1,10}(\.[0-9]{1,2})?$'
            OR condicion NOT IN ('Nuevo', 'Usado')
    ) THEN
        RAISE EXCEPTION 'Importación cancelada: existen ofertas inválidas.';
    END IF;

    IF EXISTS (
        SELECT 1 FROM staging_oferta_venta WHERE precioventa::NUMERIC <= 0
    ) THEN
        RAISE EXCEPTION 'Importación cancelada: hay precios no positivos.';
    END IF;

    IF EXISTS (
        SELECT vin FROM staging_oferta_venta GROUP BY vin HAVING COUNT(*) > 1
    ) THEN
        RAISE EXCEPTION 'Importación cancelada: existen VIN duplicados.';
    END IF;

    IF EXISTS (
        SELECT 1
        FROM staging_oferta_venta s
        WHERE NOT EXISTS (SELECT 1 FROM vehiculo v WHERE v.vin = s.vin)
    ) THEN
        RAISE EXCEPTION 'Importación cancelada: hay VIN que no están en vehiculo.';
    END IF;
END $$;

WITH insertados AS (
    INSERT INTO vehiculoventa (idvehiculo, precioventa, condicion)
    SELECT v.idvehiculo, s.precioventa::NUMERIC(12,2), s.condicion
    FROM staging_oferta_venta s
    JOIN vehiculo v ON v.vin = s.vin
    ON CONFLICT (idvehiculo) DO NOTHING
    RETURNING idvehiculo
)
SELECT COUNT(*) AS ofertas_insertadas
FROM insertados;

COMMIT;

SELECT COUNT(*) AS vehiculos_en_venta, MIN(precioventa) AS precio_minimo, MAX(precioventa) AS precio_maximo
FROM vehiculoventa;
