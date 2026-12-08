\set ON_ERROR_STOP on

CREATE TABLE IF NOT EXISTS renta_archivo (
    LIKE renta,
    fecha_archivo TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT pk_renta_archivo PRIMARY KEY (idrenta)
);

CREATE TABLE IF NOT EXISTS inspeccionrenta_archivo (
    LIKE inspeccionrenta,
    fecha_archivo TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT pk_inspeccionrenta_archivo PRIMARY KEY (idinspeccion)
);

GRANT SELECT ON renta_archivo, inspeccionrenta_archivo TO rol_consulta;
GRANT ALL PRIVILEGES ON renta_archivo, inspeccionrenta_archivo TO rol_administracion;
