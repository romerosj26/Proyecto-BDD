
\set ON_ERROR_STOP on

BEGIN;

CREATE TEMP TABLE staging_renta (
    vin TEXT,
    fechahorainicio TEXT,
    fechahoradevprevista TEXT,
    fechahoradevreal TEXT,
    tarifaaplicada TEXT,
    importetotal TEXT,
    estado TEXT,
    correocliente TEXT,
    nombrecliente TEXT,
    apellidopaternocliente TEXT,
    apellidomaternocliente TEXT,
    callecliente TEXT,
    numerocliente TEXT,
    coloniacliente TEXT,
    codigopostalcliente TEXT,
    alcaldiaMunicipioCliente TEXT,
    estadoCliente TEXT,
    numeroempleado TEXT,
    nombreempleado TEXT,
    apellidopaternoempleado TEXT,
    telefonoempleado TEXT,
    correoempleado TEXT,
    marca TEXT,
    modelo TEXT,
    anio TEXT,
    color TEXT,
    kilometraje TEXT,
    categoria TEXT,
    tarifadiaria TEXT
) ON COMMIT DROP;

\copy staging_renta FROM '/tmp/rentas_historicas.csv' WITH (FORMAT CSV, HEADER TRUE, ENCODING 'UTF8');

DO $$
BEGIN
    IF EXISTS (
        SELECT 1
        FROM staging_renta
        WHERE
            vin IS NULL OR LENGTH(TRIM(vin)) <> 17
            OR fechahorainicio !~ '^[0-9]{4}-[0-9]{2}-[0-9]{2} [0-9]{2}:[0-9]{2}:[0-9]{2}$'
            OR fechahoradevprevista !~ '^[0-9]{4}-[0-9]{2}-[0-9]{2} [0-9]{2}:[0-9]{2}:[0-9]{2}$'
            OR (COALESCE(fechahoradevreal, '') <> ''
                AND fechahoradevreal !~ '^[0-9]{4}-[0-9]{2}-[0-9]{2} [0-9]{2}:[0-9]{2}:[0-9]{2}$')
            OR tarifaaplicada !~ '^[0-9]+(\.[0-9]{1,2})?$'
            OR importetotal !~ '^[0-9]+(\.[0-9]{1,2})?$'
            OR estado NOT IN ('Reservada', 'Activa', 'Finalizada', 'Cancelada')
            OR correocliente IS NULL OR TRIM(correocliente) = ''
            OR codigopostalcliente !~ '^[0-9]{5}$'
            OR estadoCliente NOT IN ('Activo', 'Inactivo')
            OR numeroempleado IS NULL OR TRIM(numeroempleado) = ''
            OR anio !~ '^[0-9]{4}$'
            OR kilometraje !~ '^[0-9]+$'
            OR tarifadiaria !~ '^[0-9]+(\.[0-9]{1,2})?$'
            OR categoria IS NULL OR TRIM(categoria) = ''
    ) THEN
        RAISE EXCEPTION 'Importación cancelada: existen rentas inválidas.';
    END IF;

    IF EXISTS (
        SELECT vin, fechahorainicio FROM staging_renta GROUP BY vin, fechahorainicio HAVING COUNT(*) > 1
    ) THEN
        RAISE EXCEPTION 'Importación cancelada: existen rentas duplicadas (VIN y fecha de inicio).';
    END IF;

    IF EXISTS (
        SELECT 1 FROM staging_renta
        WHERE fechahoradevprevista::TIMESTAMP <= fechahorainicio::TIMESTAMP
    ) THEN
        RAISE EXCEPTION 'Importación cancelada: la devolución prevista debe ser posterior al inicio.';
    END IF;
END $$;

WITH insertadas AS (
    INSERT INTO rentaplana (
        vin, fechahorainicio, fechahoradevprevista, fechahoradevreal, tarifaaplicada, importetotal, estado,
        correocliente, nombrecliente, apellidopaternocliente, apellidomaternocliente, callecliente,
        numerocliente, coloniacliente, codigopostalcliente, alcaldiaMunicipioCliente, estadoCliente,  numeroempleado, nombreempleado,
        apellidopaternoempleado, telefonoempleado, correoempleado, marca, modelo, anio, color,
        kilometraje, categoria, tarifadiaria
    )
    SELECT
        vin, fechahorainicio::TIMESTAMP, fechahoradevprevista::TIMESTAMP,
        NULLIF(fechahoradevreal, '')::TIMESTAMP, tarifaaplicada::NUMERIC(10,2), importetotal::NUMERIC(12,2), estado,
        correocliente, nombrecliente, apellidopaternocliente, NULLIF(apellidomaternocliente, ''), callecliente,
        numerocliente, coloniacliente, codigopostalcliente, alcaldiaMunicipioCliente, estadoCliente, numeroempleado, nombreempleado,
        apellidopaternoempleado, telefonoempleado, correoempleado, marca, modelo, anio::SMALLINT, color,
        kilometraje::INTEGER, categoria, tarifadiaria::NUMERIC(10,2)
    FROM staging_renta
    ON CONFLICT (vin, fechahorainicio) DO NOTHING
    RETURNING vin
)
SELECT COUNT(*) AS rentas_planas_insertadas
FROM insertadas;

COMMIT;

SELECT COUNT(*) AS filas_en_renta_plana FROM rentaplana;
