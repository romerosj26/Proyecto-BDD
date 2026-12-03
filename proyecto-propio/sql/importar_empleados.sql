
\set ON_ERROR_STOP on

BEGIN;

CREATE TEMP TABLE staging_empleado (
    numeroempleado TEXT,
    nombre TEXT,
    apellidopaterno TEXT,
    apellidomaterno TEXT,
    telefono TEXT,
    correo TEXT
) ON COMMIT DROP;

\copy staging_empleado FROM '/tmp/empleados.csv' WITH (FORMAT CSV, HEADER TRUE, ENCODING 'UTF8');

DO $$
BEGIN
    IF EXISTS (
        SELECT 1
        FROM staging_empleado
        WHERE
            numeroempleado IS NULL OR TRIM(numeroempleado) = '' OR LENGTH(numeroempleado) > 20
            OR nombre IS NULL OR TRIM(nombre) = '' OR LENGTH(nombre) > 60
            OR apellidopaterno IS NULL OR TRIM(apellidopaterno) = '' OR LENGTH(apellidopaterno) > 60
            OR LENGTH(COALESCE(apellidomaterno, '')) > 60
            OR telefono IS NULL OR TRIM(telefono) = '' OR LENGTH(telefono) > 15
            OR correo IS NULL OR TRIM(correo) = '' OR LENGTH(correo) > 100
    ) THEN
        RAISE EXCEPTION 'Importación cancelada: existen empleados inválidos.';
    END IF;

    IF EXISTS (
        SELECT numeroempleado FROM staging_empleado GROUP BY numeroempleado HAVING COUNT(*) > 1
    ) OR EXISTS (
        SELECT correo FROM staging_empleado GROUP BY correo HAVING COUNT(*) > 1
    ) THEN
        RAISE EXCEPTION 'Importación cancelada: número de empleado o correo duplicado en el archivo.';
    END IF;
END $$;

WITH insertados AS (
    INSERT INTO empleado (numeroempleado, nombre, apellidopaterno, apellidomaterno, telefono, correo)
    SELECT
        TRIM(s.numeroempleado),
        TRIM(s.nombre),
        TRIM(s.apellidopaterno),
        NULLIF(TRIM(s.apellidomaterno), ''),
        TRIM(s.telefono),
        TRIM(s.correo)
    FROM staging_empleado s
    WHERE NOT EXISTS (
        SELECT 1 FROM empleado e
        WHERE e.numeroempleado = TRIM(s.numeroempleado) OR e.correo = TRIM(s.correo)
    )
    ORDER BY s.numeroempleado
    RETURNING idempleado
)
SELECT COUNT(*) AS empleados_insertados
FROM insertados;

COMMIT;

SELECT idempleado, numeroempleado, nombre, apellidopaterno, correo
FROM empleado
ORDER BY idempleado;
