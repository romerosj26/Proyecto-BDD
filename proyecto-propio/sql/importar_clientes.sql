
BEGIN;

CREATE TEMP TABLE staging_cliente (
    correo VARCHAR(100),
    nombre VARCHAR(60),
    apellidoPaterno VARCHAR(60),
    apellidoMaterno VARCHAR(60),
    calle VARCHAR(80),
    numero VARCHAR(10),
    colonia VARCHAR(60),
    codigoPostal CHAR(5),
    alcaldiaMunicipio VARCHAR(60),
    estado VARCHAR(10)
);

\copy staging_cliente (correo, nombre, apellidoPaterno, apellidoMaterno, calle, numero, colonia, codigoPostal, alcaldiaMunicipio, estado) FROM '/tmp/clientes.csv' WITH (FORMAT CSV, HEADER TRUE, ENCODING 'UTF8')

INSERT INTO cliente (
    nombre,
    apellidoPaterno,
    apellidoMaterno,
    correo,
    calle,
    numero,
    colonia,
    codigoPostal,
    alcaldiaMunicipio,
    estadoCliente
)
SELECT
    TRIM(nombre),
    TRIM(apellidoPaterno),
    NULLIF(TRIM(apellidoMaterno), ''),
    TRIM(correo),
    TRIM(calle),
    TRIM(numero),
    TRIM(colonia),
    TRIM(codigoPostal),
    TRIM(alcaldiaMunicipio),
    TRIM(estado)
FROM staging_cliente
ON CONFLICT (correo) DO UPDATE SET
    nombre = EXCLUDED.nombre,
    apellidoPaterno = EXCLUDED.apellidoPaterno,
    apellidoMaterno = EXCLUDED.apellidoMaterno,
    calle = EXCLUDED.calle,
    numero = EXCLUDED.numero,
    colonia = EXCLUDED.colonia,
    codigoPostal = EXCLUDED.codigoPostal,
    alcaldiaMunicipio = EXCLUDED.alcaldiaMunicipio,
    estadoCliente = EXCLUDED.estadoCliente;

COMMIT;

SELECT idcliente, nombre, apellidoPaterno, apellidoMaterno, correo, codigoPostal, alcaldiaMunicipio, estadoCliente
FROM cliente
ORDER BY idcliente;
