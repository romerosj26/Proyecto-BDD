
\set ON_ERROR_STOP on

BEGIN;

CREATE TEMP TABLE staging_venta (
    folio TEXT,
    correocliente TEXT,
    numeroempleado TEXT,
    fecha TEXT,
    numlinea TEXT,
    vin TEXT,
    precioaplicado TEXT
) ON COMMIT DROP;

\copy staging_venta FROM '/tmp/ventas.csv' WITH (FORMAT CSV, HEADER TRUE, ENCODING 'UTF8');

DO $$
DECLARE
    v RECORD;
    v_idventa INTEGER;
    v_idcliente INTEGER;
    v_idempleado INTEGER;
    v_importe NUMERIC(12,2);
    v_insertadas INTEGER := 0;
BEGIN
    IF EXISTS (
        SELECT 1
        FROM staging_venta
        WHERE
            folio !~ '^[0-9]+$'
            OR fecha !~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'
            OR numlinea !~ '^[0-9]+$'
            OR LENGTH(TRIM(vin)) <> 17
            OR precioaplicado !~ '^[0-9]{1,10}(\.[0-9]{1,2})?$'
    ) THEN
        RAISE EXCEPTION 'Importación cancelada: existen ventas inválidas.';
    END IF;

    IF EXISTS (
        SELECT 1
        FROM staging_venta s
        WHERE NOT EXISTS (SELECT 1 FROM cliente c WHERE c.correo = s.correocliente)
           OR NOT EXISTS (SELECT 1 FROM empleado e WHERE e.numeroempleado = s.numeroempleado)
           OR NOT EXISTS (
                SELECT 1 FROM vehiculo ve JOIN vehiculoventa vv ON vv.idvehiculo = ve.idvehiculo
                WHERE ve.vin = s.vin)
    ) THEN
        RAISE EXCEPTION 'Importación cancelada: cliente, empleado o vehículo en venta inexistente.';
    END IF;

    FOR v IN
        SELECT folio::INTEGER AS folio, correocliente, numeroempleado, fecha::DATE AS fecha,
               SUM(precioaplicado::NUMERIC) AS importe
        FROM staging_venta
        GROUP BY folio, correocliente, numeroempleado, fecha
        ORDER BY folio::INTEGER
    LOOP
        SELECT idcliente INTO v_idcliente FROM cliente WHERE correo = v.correocliente;
        SELECT idempleado INTO v_idempleado FROM empleado WHERE numeroempleado = v.numeroempleado;
        v_importe := v.importe;

        IF EXISTS (
            SELECT 1
            FROM detalleventa d
            JOIN vehiculo ve ON ve.idvehiculo = d.idvehiculo
            JOIN staging_venta s ON s.vin = ve.vin
            WHERE s.folio::INTEGER = v.folio
        ) THEN
            CONTINUE;
        END IF;

        INSERT INTO venta (idcliente, idempleado, fecha, importetotal)
        VALUES (v_idcliente, v_idempleado, v.fecha, v_importe)
        RETURNING idventa INTO v_idventa;

        INSERT INTO detalleventa (idventa, numlinea, idvehiculo, precioaplicado)
        SELECT v_idventa, s.numlinea::SMALLINT, ve.idvehiculo, s.precioaplicado::NUMERIC(12,2)
        FROM staging_venta s
        JOIN vehiculo ve ON ve.vin = s.vin
        WHERE s.folio::INTEGER = v.folio
        ORDER BY s.numlinea::SMALLINT;

        UPDATE vehiculo SET estadoinventario = 'Vendido'
        WHERE idvehiculo IN (SELECT idvehiculo FROM detalleventa WHERE idventa = v_idventa);

        v_insertadas := v_insertadas + 1;
    END LOOP;

    RAISE NOTICE 'Ventas insertadas: %', v_insertadas;
END $$;

COMMIT;

SELECT COUNT(*) AS total_ventas, SUM(importetotal) AS importe_total FROM venta;
