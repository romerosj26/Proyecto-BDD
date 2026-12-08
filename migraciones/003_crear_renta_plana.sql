BEGIN;

CREATE TABLE rentaPlana (
    VIN                     CHAR(17)      NOT NULL,
    fechaHoraInicio         TIMESTAMP     NOT NULL,
    fechaHoraDevPrevista    TIMESTAMP     NOT NULL,
    fechaHoraDevReal        TIMESTAMP,
    tarifaAplicada          DECIMAL(10,2) NOT NULL,
    importeTotal            DECIMAL(12,2) NOT NULL,
    estado                  VARCHAR(20)   NOT NULL,
    correoCliente           VARCHAR(100)  NOT NULL,
    nombreCliente           VARCHAR(60)   NOT NULL,
    apellidoPaternoCliente  VARCHAR(60)   NOT NULL,
    apellidoMaternoCliente  VARCHAR(60),
    calleCliente            VARCHAR(80)   NOT NULL,
    numeroCliente           VARCHAR(10)   NOT NULL,
    coloniaCliente          VARCHAR(60)   NOT NULL,
    codigoPostalCliente     CHAR(5)       NOT NULL,
	alcaldiamunicipiocliente       VARCHAR(60),
    estadoCliente                  VARCHAR(10)   NOT NULL,
    numeroEmpleado          VARCHAR(20)   NOT NULL,
    nombreEmpleado          VARCHAR(60)   NOT NULL,
    apellidoPaternoEmpleado VARCHAR(60)   NOT NULL,
    telefonoEmpleado        VARCHAR(15)   NOT NULL,
    correoEmpleado          VARCHAR(100)  NOT NULL,
    marca                   VARCHAR(40)   NOT NULL,
    modelo                  VARCHAR(40)   NOT NULL,
    anio                    SMALLINT      NOT NULL,
    color                   VARCHAR(30)   NOT NULL,
    kilometraje             INT           NOT NULL,
    categoria               VARCHAR(30)   NOT NULL,
    tarifaDiaria            DECIMAL(10,2) NOT NULL,
    CONSTRAINT pk_rentaplana PRIMARY KEY (VIN, fechaHoraInicio)
);

COMMIT;
