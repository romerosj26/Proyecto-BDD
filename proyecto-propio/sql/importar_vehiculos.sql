
\set ON_ERROR_STOP on

BEGIN;

-- 1. Tabla temporal para recibir los datos del CSV.
CREATE TEMP TABLE staging_vehiculo (
    vin TEXT,
    marca TEXT,
    modelo TEXT,
    anio TEXT,
    color TEXT,
    kilometraje TEXT,
    estadoinventario TEXT,
    tipo TEXT,
    version TEXT,
    placas TEXT
) ON COMMIT DROP;

-- 2. Cargar CSV dentro de la tabla temporal.
\copy staging_vehiculo FROM '/tmp/vehiculos_para_importar.csv' WITH (FORMAT CSV, HEADER TRUE, ENCODING 'UTF8');

-- 3. Validar información obligatoria y formatos.
DO $$
BEGIN
    IF EXISTS (
        SELECT 1
        FROM staging_vehiculo
        WHERE
            vin IS NULL OR LENGTH(TRIM(vin)) <> 17
            OR marca IS NULL OR TRIM(marca) = ''
            OR LENGTH(marca) > 40
            OR modelo IS NULL OR TRIM(modelo) = ''
            OR LENGTH(modelo) > 40
            OR anio !~ '^[0-9]{4}$'
            OR color IS NULL OR TRIM(color) = ''
            OR LENGTH(color) > 30
            OR kilometraje !~ '^[0-9]+$'
            OR estadoinventario <> 'Disponible'
            OR tipo NOT IN ('Automatico', 'Estandar')
            OR version IS NULL OR TRIM(version) = ''
            OR LENGTH(version) > 100
            OR placas IS NULL OR TRIM(placas) = ''
            OR LENGTH(placas) > 15
    ) THEN
        RAISE EXCEPTION
            'Importación cancelada: existen registros inválidos.';
    END IF;

    -- Validar rangos numéricos.
    IF EXISTS (
        SELECT 1
        FROM staging_vehiculo
        WHERE
            anio::INTEGER NOT BETWEEN 1980 AND 2100
            OR kilometraje::BIGINT > 2147483647
    ) THEN
        RAISE EXCEPTION
            'Importación cancelada: año o kilometraje fuera de rango.';
    END IF;

    -- No permitir VIN duplicados en el archivo.
    IF EXISTS (
        SELECT vin
        FROM staging_vehiculo
        GROUP BY vin
        HAVING COUNT(*) > 1
    ) THEN
        RAISE EXCEPTION
            'Importación cancelada: existen VIN duplicados.';
    END IF;

    -- No permitir placas duplicadas.
    IF EXISTS (
        SELECT placas
        FROM staging_vehiculo
        GROUP BY placas
        HAVING COUNT(*) > 1
    ) THEN
        RAISE EXCEPTION
            'Importación cancelada: existen placas duplicadas.';
    END IF;

    -- Si un VIN ya existe, sus datos deben coincidir.
    IF EXISTS (
        SELECT 1
        FROM staging_vehiculo s
        JOIN vehiculo v ON v.vin = s.vin
        WHERE
            v.marca IS DISTINCT FROM s.marca
            OR v.modelo IS DISTINCT FROM s.modelo
            OR v.anio IS DISTINCT FROM s.anio::SMALLINT
            OR v.color IS DISTINCT FROM s.color
            OR v.kilometraje IS DISTINCT FROM s.kilometraje::INTEGER
            OR v.estadoinventario IS DISTINCT FROM s.estadoinventario
            OR v.tipo IS DISTINCT FROM s.tipo
            OR v.version IS DISTINCT FROM s.version
            OR v.placas IS DISTINCT FROM s.placas
    ) THEN
        RAISE EXCEPTION
            'Importación cancelada: un VIN existente tiene datos diferentes.';
    END IF;
END $$;

-- 4. Insertar vehículos.
-- Los VIN ya existentes e idénticos no se duplican.
WITH insertados AS (
    INSERT INTO vehiculo (
        vin,
        marca,
        modelo,
        anio,
        color,
        kilometraje,
        estadoinventario,
        tipo,
        version,
        placas
    )
    SELECT
        vin,
        marca,
        modelo,
        anio::SMALLINT,
        color,
        kilometraje::INTEGER,
        estadoinventario,
        tipo,
        version,
        placas
    FROM staging_vehiculo
    ON CONFLICT (vin) DO NOTHING
    RETURNING idvehiculo
)
SELECT COUNT(*) AS vehiculos_insertados
FROM insertados;

-- 5. Confirmar transacción.
COMMIT;

-- 6. Mostrar inventario final.
SELECT
    COUNT(*) AS total_vehiculos,
    COUNT(*) FILTER (
        WHERE estadoinventario = 'Disponible'
    ) AS disponibles
FROM vehiculo;
