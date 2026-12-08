\set ON_ERROR_STOP on

BEGIN;

CREATE TEMP TABLE staging_usuario (
    numeroempleado TEXT,
    nombreusuario TEXT,
    password_hash TEXT,
    rol TEXT,
    activo TEXT
) ON COMMIT DROP;

\copy staging_usuario FROM '/tmp/usuarios.csv' WITH (FORMAT CSV, HEADER TRUE, ENCODING 'UTF8');

DO $$
BEGIN
    IF EXISTS (
        SELECT 1
        FROM staging_usuario s
        WHERE s.numeroempleado IS NULL OR TRIM(s.numeroempleado) = ''
            OR s.nombreusuario IS NULL OR TRIM(s.nombreusuario) = '' OR LENGTH(s.nombreusuario) > 50
            OR s.password_hash IS NULL OR TRIM(s.password_hash) = '' OR LENGTH(s.password_hash) > 255
            OR s.rol NOT IN ('Administrador', 'Empleado')
            OR LOWER(s.activo) NOT IN ('true', 'false')
    ) THEN
        RAISE EXCEPTION 'Importación cancelada: existen usuarios inválidos.';
    END IF;

    IF EXISTS (
        SELECT 1 FROM staging_usuario s
        WHERE NOT EXISTS (SELECT 1 FROM empleado e WHERE e.numeroempleado = TRIM(s.numeroempleado))
    ) THEN
        RAISE EXCEPTION 'Importación cancelada: hay usuarios cuyo empleado no existe.';
    END IF;

    IF EXISTS (
        SELECT LOWER(TRIM(nombreusuario)) FROM staging_usuario GROUP BY 1 HAVING COUNT(*) > 1
    ) OR EXISTS (
        SELECT numeroempleado FROM staging_usuario GROUP BY 1 HAVING COUNT(*) > 1
    ) THEN
        RAISE EXCEPTION 'Importación cancelada: nombre de usuario o empleado duplicado en el archivo.';
    END IF;
END $$;

WITH insertados AS (
    INSERT INTO usuario (idempleado, nombreusuario, password_hash, rol, activo)
    SELECT e.idempleado, TRIM(s.nombreusuario), TRIM(s.password_hash), s.rol, LOWER(s.activo)::BOOLEAN
    FROM staging_usuario s
    JOIN empleado e ON e.numeroempleado = TRIM(s.numeroempleado)
    WHERE NOT EXISTS (
        SELECT 1 FROM usuario u
        WHERE u.idempleado = e.idempleado OR LOWER(u.nombreusuario) = LOWER(TRIM(s.nombreusuario))
    )
    ORDER BY e.idempleado
    RETURNING idusuario
)
SELECT COUNT(*) AS usuarios_insertados
FROM insertados;

COMMIT;

SELECT u.idusuario, e.numeroempleado, u.nombreusuario, u.rol, u.activo
FROM usuario u
JOIN empleado e ON e.idempleado = u.idempleado
ORDER BY u.idusuario;
