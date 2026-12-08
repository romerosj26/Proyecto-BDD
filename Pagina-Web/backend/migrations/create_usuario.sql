
CREATE TABLE IF NOT EXISTS usuario (

    idusuario INT GENERATED ALWAYS AS IDENTITY,

    idempleado INT NOT NULL,

    nombreusuario VARCHAR(50) NOT NULL,

    password_hash VARCHAR(255) NOT NULL,

    rol VARCHAR(20) NOT NULL DEFAULT 'Empleado',

    activo BOOLEAN NOT NULL DEFAULT TRUE,

    CONSTRAINT pk_usuario
        PRIMARY KEY (idusuario),

    CONSTRAINT fk_usuario_empleado
        FOREIGN KEY (idempleado)
        REFERENCES empleado (idempleado)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    CONSTRAINT uq_usuario_empleado
        UNIQUE (idempleado),

    CONSTRAINT ck_usuario_rol
        CHECK (rol IN ('Administrador', 'Empleado')),

    CONSTRAINT ck_usuario_nombre
        CHECK (BTRIM(nombreusuario) <> ''),

    CONSTRAINT ck_usuario_password
        CHECK (BTRIM(password_hash) <> '')
);

-- Los nombres de usuario serán únicos
-- sin distinguir mayúsculas y minúsculas.
CREATE UNIQUE INDEX IF NOT EXISTS uq_usuario_nombre
ON usuario (LOWER(nombreusuario));
