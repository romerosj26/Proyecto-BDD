
BEGIN;

CREATE TEMP TABLE staging_cliente (
    correo VARCHAR(100),
    nombre VARCHAR(60),
    apellidoPaterno VARCHAR(60),
    apellidoMaterno VARCHAR(60),
    calle VARCHAR(80),
    numero VARCHAR(10),
    colonia VARCHAR(60),
    codigoPostal CHAR(5)
);

\copy staging_cliente (correo, nombre, apellidoPaterno, apellidoMaterno, calle, numero, colonia, codigoPostal) FROM '/tmp/clientes.csv' WITH (FORMAT CSV, HEADER TRUE, ENCODING 'UTF8')

INSERT INTO cliente (
    nombre,
    apellidoPaterno,
    apellidoMaterno,
    correo,
    calle,
    numero,
    colonia,
    codigoPostal
)
SELECT
    TRIM(nombre),
    TRIM(apellidoPaterno),
    NULLIF(TRIM(apellidoMaterno), ''),
    TRIM(correo),
    TRIM(calle),
    TRIM(numero),
    TRIM(colonia),
    TRIM(codigoPostal)
FROM staging_cliente
ON CONFLICT (correo) DO UPDATE SET
    nombre = EXCLUDED.nombre,
    apellidoPaterno = EXCLUDED.apellidoPaterno,
    apellidoMaterno = EXCLUDED.apellidoMaterno,
    calle = EXCLUDED.calle,
    numero = EXCLUDED.numero,
    colonia = EXCLUDED.colonia,
    codigoPostal = EXCLUDED.codigoPostal;

COMMIT;

SELECT idcliente, nombre, apellidoPaterno, apellidoMaterno, correo, codigoPostal
FROM cliente
ORDER BY idcliente;
