
\set ON_ERROR_STOP on

BEGIN;

CREATE TEMP TABLE staging_telefono (
    correo TEXT,
    telefono TEXT
) ON COMMIT DROP;

\copy staging_telefono FROM '/tmp/telefonos_cliente.csv' WITH (FORMAT CSV, HEADER TRUE, ENCODING 'UTF8');

DO $$
BEGIN
    IF EXISTS (
        SELECT 1
        FROM staging_telefono
        WHERE
            correo IS NULL OR TRIM(correo) = ''
            OR telefono IS NULL OR TRIM(telefono) = ''
            OR LENGTH(telefono) > 15
            OR telefono !~ '^[0-9]+$'
    ) THEN
        RAISE EXCEPTION 'Importación cancelada: existen teléfonos inválidos.';
    END IF;

    IF EXISTS (
        SELECT 1
        FROM staging_telefono s
        WHERE NOT EXISTS (SELECT 1 FROM cliente c WHERE c.correo = TRIM(s.correo))
    ) THEN
        RAISE EXCEPTION 'Importación cancelada: hay teléfonos de clientes que no existen.';
    END IF;
END $$;

WITH insertados AS (
    INSERT INTO telefonocliente (idcliente, telefono)
    SELECT DISTINCT c.idcliente, TRIM(s.telefono)
    FROM staging_telefono s
    JOIN cliente c ON c.correo = TRIM(s.correo)
    ON CONFLICT (idcliente, telefono) DO NOTHING
    RETURNING idcliente
)
SELECT COUNT(*) AS telefonos_insertados
FROM insertados;

COMMIT;

SELECT COUNT(*) AS total_telefonos, COUNT(DISTINCT idcliente) AS clientes_con_telefono
FROM telefonocliente;
