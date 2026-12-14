BEGIN;

-- MEJORA 1 (Issue #2): Reportes ciudadanos y deteccion geoespacial de fugas
CREATE TABLE IF NOT EXISTS fact_reporte_fuga (
    id_reporte          SERIAL PRIMARY KEY,
    id_ubicacion        INTEGER NOT NULL,
    id_tiempo           INTEGER NOT NULL,
    folio_ciudadano     VARCHAR(30) UNIQUE NOT NULL,
    fecha_reporte       TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    latitud             NUMERIC(9, 6) NOT NULL CHECK (latitud BETWEEN 19.000000 AND 19.600000),
    longitud            NUMERIC(9, 6) NOT NULL CHECK (longitud BETWEEN -99.400000 AND -98.900000),
    gravedad            VARCHAR(15) NOT NULL CHECK (gravedad IN ('Baja', 'Media', 'Alta', 'Critica')),
    estatus_atencion    VARCHAR(20) NOT NULL DEFAULT 'Abierto'
                        CHECK (estatus_atencion IN ('Abierto', 'En Proceso', 'Reparado')),
    volumen_estimado_m3 NUMERIC(10, 2) DEFAULT 0 CHECK (volumen_estimado_m3 >= 0),
    CONSTRAINT fk_fuga_ubicacion FOREIGN KEY (id_ubicacion)
        REFERENCES dim_ubicacion (id_ubicacion) ON DELETE RESTRICT,
    CONSTRAINT fk_fuga_tiempo FOREIGN KEY (id_tiempo)
        REFERENCES dim_tiempo (id_tiempo) ON DELETE RESTRICT
);

-- MEJORA 2 (Issue #3): Estratificacion por tipo de tarifa y regimen de tenencia
CREATE TABLE IF NOT EXISTS dim_tarifa_tenencia (
    id_tarifa           SERIAL PRIMARY KEY,
    clave_tarifa        VARCHAR(20) UNIQUE NOT NULL,
    tipo_tarifa         VARCHAR(30) NOT NULL
                        CHECK (tipo_tarifa IN ('Domestica', 'Comercial', 'Mixta', 'Industrial')),
    subsidio_porcentaje NUMERIC(5, 2) NOT NULL DEFAULT 0.00
                        CHECK (subsidio_porcentaje BETWEEN 0 AND 100),
    regimen_tenencia    VARCHAR(40) NOT NULL
                        CHECK (regimen_tenencia IN ('Propiedad Privada', 'Condominio', 'Comercial/Arrendado', 'Publico')),
    descripcion         TEXT
);

ALTER TABLE fact_consumo_agua
    ADD COLUMN IF NOT EXISTS id_tarifa INTEGER;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'fk_consumo_tarifa'
    ) THEN
        ALTER TABLE fact_consumo_agua
            ADD CONSTRAINT fk_consumo_tarifa FOREIGN KEY (id_tarifa)
            REFERENCES dim_tarifa_tenencia (id_tarifa) ON DELETE SET NULL;
    END IF;
END $$;

-- MEJORA 3 (Issue #4): Monitoreo de tandeo y fuente de abastecimiento
CREATE TABLE IF NOT EXISTS dim_fuente_abastecimiento (
    id_fuente           SERIAL PRIMARY KEY,
    nombre_fuente       VARCHAR(60) UNIQUE NOT NULL,
    tipo_fuente         VARCHAR(30) NOT NULL
                        CHECK (tipo_fuente IN ('Sistema Cutzamala', 'Sistema Lerma', 'Pozos Locales', 'Manantiales')),
    capacidad_lps       NUMERIC(10, 2) CHECK (capacidad_lps > 0),
    estado_operativo    VARCHAR(20) NOT NULL DEFAULT 'Normal'
                        CHECK (estado_operativo IN ('Normal', 'Reducido', 'Critico'))
);

CREATE TABLE IF NOT EXISTS fact_monitoreo_tandeo (
    id_tandeo               SERIAL PRIMARY KEY,
    id_ubicacion            INTEGER NOT NULL,
    id_tiempo               INTEGER NOT NULL,
    id_fuente               INTEGER NOT NULL,
    esquema_tandeo          BOOLEAN NOT NULL DEFAULT FALSE,
    dias_suministro_semana  SMALLINT NOT NULL CHECK (dias_suministro_semana BETWEEN 0 AND 7),
    horas_promedio_dia      NUMERIC(4, 2) NOT NULL CHECK (horas_promedio_dia BETWEEN 0 AND 24),
    presion_red_psi         NUMERIC(5, 2) CHECK (presion_red_psi >= 0),
    CONSTRAINT fk_tandeo_ubicacion FOREIGN KEY (id_ubicacion)
        REFERENCES dim_ubicacion (id_ubicacion) ON DELETE RESTRICT,
    CONSTRAINT fk_tandeo_tiempo FOREIGN KEY (id_tiempo)
        REFERENCES dim_tiempo (id_tiempo) ON DELETE RESTRICT,
    CONSTRAINT fk_tandeo_fuente FOREIGN KEY (id_fuente)
        REFERENCES dim_fuente_abastecimiento (id_fuente) ON DELETE RESTRICT
);

-- DATOS SEMILLA DE PRUEBA
INSERT INTO dim_tarifa_tenencia (clave_tarifa, tipo_tarifa, subsidio_porcentaje, regimen_tenencia, descripcion)
VALUES
    ('TAR-DOM-POP', 'Domestica', 65.00, 'Propiedad Privada', 'Tarifa domestica popular con subsidio gubernamental'),
    ('TAR-DOM-MED', 'Domestica', 25.00, 'Condominio', 'Tarifa domestica media en regimen condominal'),
    ('TAR-MIX-01',  'Mixta',     10.00, 'Propiedad Privada', 'Uso habitacional con comercio vecinal en planta baja'),
    ('TAR-COM-01',  'Comercial',  0.00, 'Comercial/Arrendado', 'Tarifa comercial sin subsidio')
ON CONFLICT (clave_tarifa) DO NOTHING;

UPDATE fact_consumo_agua
SET id_tarifa = CASE
    WHEN COALESCE(consumo_total, 0) > 100000 THEN (SELECT id_tarifa FROM dim_tarifa_tenencia WHERE clave_tarifa = 'TAR-COM-01')
    WHEN COALESCE(consumo_total, 0) > 40000  THEN (SELECT id_tarifa FROM dim_tarifa_tenencia WHERE clave_tarifa = 'TAR-MIX-01')
    WHEN COALESCE(consumo_total, 0) > 15000  THEN (SELECT id_tarifa FROM dim_tarifa_tenencia WHERE clave_tarifa = 'TAR-DOM-MED')
    ELSE (SELECT id_tarifa FROM dim_tarifa_tenencia WHERE clave_tarifa = 'TAR-DOM-POP')
END
WHERE id_tarifa IS NULL;

INSERT INTO dim_fuente_abastecimiento (nombre_fuente, tipo_fuente, capacidad_lps, estado_operativo)
VALUES
    ('Acueducto Cutzamala - Tanque Cerro de la Estrella', 'Sistema Cutzamala', 4800.00, 'Reducido'),
    ('Sistema Lerma - Ramal Sur', 'Sistema Lerma', 3200.00, 'Normal'),
    ('Bateria de Pozos Iztapalapa-Tlahuac', 'Pozos Locales', 1950.00, 'Critico'),
    ('Manantiales Desierto de los Leones', 'Manantiales', 650.00, 'Normal')
ON CONFLICT (nombre_fuente) DO NOTHING;

INSERT INTO fact_reporte_fuga (id_ubicacion, id_tiempo, folio_ciudadano, latitud, longitud, gravedad, estatus_atencion, volumen_estimado_m3)
SELECT
    u.id_ubicacion,
    t.id_tiempo,
    'SACMEX-2026-00' || ROW_NUMBER() OVER (),
    19.357800,
    -99.067100,
    'Critica',
    'Abierto',
    420.50
FROM dim_ubicacion u
CROSS JOIN (SELECT id_tiempo FROM dim_tiempo ORDER BY id_tiempo DESC LIMIT 1) t
WHERE u.alcaldia ILIKE '%IZTAPALAPA%'
LIMIT 3
ON CONFLICT (folio_ciudadano) DO NOTHING;

INSERT INTO fact_monitoreo_tandeo (id_ubicacion, id_tiempo, id_fuente, esquema_tandeo, dias_suministro_semana, horas_promedio_dia, presion_red_psi)
SELECT
    u.id_ubicacion,
    t.id_tiempo,
    f.id_fuente,
    TRUE,
    3,
    6.50,
    12.40
FROM dim_ubicacion u
CROSS JOIN (SELECT id_tiempo FROM dim_tiempo ORDER BY id_tiempo DESC LIMIT 1) t
CROSS JOIN (SELECT id_fuente FROM dim_fuente_abastecimiento WHERE tipo_fuente = 'Sistema Cutzamala' LIMIT 1) f
WHERE u.alcaldia ILIKE '%IZTAPALAPA%'
LIMIT 5;

COMMIT;

