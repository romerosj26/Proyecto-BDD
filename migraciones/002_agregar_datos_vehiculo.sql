
ALTER TABLE vehiculo
ADD COLUMN IF NOT EXISTS tipo VARCHAR(15),
ADD COLUMN IF NOT EXISTS version VARCHAR(100),
ADD COLUMN IF NOT EXISTS placas VARCHAR(15);

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conname = 'ck_vehiculo_tipo'
    ) THEN
        ALTER TABLE vehiculo
        ADD CONSTRAINT ck_vehiculo_tipo
        CHECK (
            tipo IS NULL
            OR tipo IN ('Automatico', 'Estandar')
        );
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conname = 'ck_vehiculo_placas'
    ) THEN
        ALTER TABLE vehiculo
        ADD CONSTRAINT ck_vehiculo_placas
        CHECK (
            placas IS NULL
            OR LENGTH(TRIM(placas)) > 0
        );
    END IF;
END $$;
