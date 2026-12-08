\set ON_ERROR_STOP on

CREATE TABLE IF NOT EXISTS auditoria (
    idauditoria BIGINT GENERATED ALWAYS AS IDENTITY,
    tabla TEXT NOT NULL,
    operacion TEXT NOT NULL,
    idregistro TEXT NOT NULL,
    usuario_sesion TEXT NOT NULL DEFAULT session_user,
    usuario_actual TEXT NOT NULL DEFAULT current_user,
    fecha TIMESTAMPTZ NOT NULL DEFAULT now(),
    antes JSONB,
    despues JSONB,
    CONSTRAINT pk_auditoria PRIMARY KEY (idauditoria),
    CONSTRAINT ck_auditoria_operacion CHECK (operacion IN ('INSERT', 'UPDATE', 'DELETE'))
);

CREATE OR REPLACE FUNCTION fn_auditar() RETURNS TRIGGER
LANGUAGE plpgsql AS $$
DECLARE
    v_fila JSONB := to_jsonb(CASE WHEN TG_OP = 'DELETE' THEN OLD ELSE NEW END);
BEGIN
    INSERT INTO auditoria (tabla, operacion, idregistro, antes, despues)
    VALUES (TG_TABLE_NAME, TG_OP, v_fila ->> TG_ARGV[0],
            CASE WHEN TG_OP = 'INSERT' THEN NULL ELSE to_jsonb(OLD) END,
            CASE WHEN TG_OP = 'DELETE' THEN NULL ELSE to_jsonb(NEW) END);
    RETURN NULL;
END $$;

DROP TRIGGER IF EXISTS trg_auditar_renta ON renta;
CREATE TRIGGER trg_auditar_renta
AFTER INSERT OR UPDATE OR DELETE ON renta
FOR EACH ROW EXECUTE FUNCTION fn_auditar('idrenta');

DROP TRIGGER IF EXISTS trg_auditar_precio_venta ON vehiculoventa;
CREATE TRIGGER trg_auditar_precio_venta
AFTER UPDATE OF precioventa ON vehiculoventa
FOR EACH ROW WHEN (OLD.precioventa IS DISTINCT FROM NEW.precioventa)
EXECUTE FUNCTION fn_auditar('idvehiculo');

DROP TRIGGER IF EXISTS trg_auditar_tarifa_renta ON vehiculorenta;
CREATE TRIGGER trg_auditar_tarifa_renta
AFTER UPDATE OF tarifadiaria ON vehiculorenta
FOR EACH ROW WHEN (OLD.tarifadiaria IS DISTINCT FROM NEW.tarifadiaria)
EXECUTE FUNCTION fn_auditar('idvehiculo');

CREATE OR REPLACE FUNCTION fn_renta_validar() RETURNS TRIGGER
LANGUAGE plpgsql AS $$
DECLARE
    v_estado VARCHAR;
BEGIN
    IF NEW.estado IN ('Reservada', 'Activa') THEN
        SELECT estadoinventario INTO v_estado FROM vehiculo WHERE idvehiculo = NEW.idvehiculo;
        IF v_estado IS DISTINCT FROM 'Disponible' THEN
            RAISE EXCEPTION 'No se puede registrar la renta: el vehiculo % esta en estado "%" y no esta disponible.',
                NEW.idvehiculo, COALESCE(v_estado, 'inexistente')
                USING ERRCODE = 'check_violation';
        END IF;
    END IF;
    RETURN NEW;
END $$;

DROP TRIGGER IF EXISTS trg_renta_validar ON renta;
CREATE TRIGGER trg_renta_validar
BEFORE INSERT OR UPDATE OF estado, idvehiculo ON renta
FOR EACH ROW EXECUTE FUNCTION fn_renta_validar();

CREATE OR REPLACE FUNCTION fn_detalleventa_validar() RETURNS TRIGGER
LANGUAGE plpgsql AS $$
DECLARE
    v_estado VARCHAR;
BEGIN
    SELECT estadoinventario INTO v_estado FROM vehiculo WHERE idvehiculo = NEW.idvehiculo;
    IF v_estado IS DISTINCT FROM 'Disponible' THEN
        RAISE EXCEPTION 'No se puede vender el vehiculo %: su estado es "%".',
            NEW.idvehiculo, COALESCE(v_estado, 'inexistente')
            USING ERRCODE = 'check_violation';
    END IF;
    RETURN NEW;
END $$;

DROP TRIGGER IF EXISTS trg_detalleventa_validar ON detalleventa;
CREATE TRIGGER trg_detalleventa_validar
BEFORE INSERT ON detalleventa
FOR EACH ROW EXECUTE FUNCTION fn_detalleventa_validar();

CREATE OR REPLACE FUNCTION fn_venta_total() RETURNS TRIGGER
LANGUAGE plpgsql AS $$
DECLARE
    v_id INT;
BEGIN
    FOR v_id IN
        SELECT DISTINCT x FROM unnest(ARRAY[
            CASE WHEN TG_OP <> 'INSERT' THEN OLD.idventa END,
            CASE WHEN TG_OP <> 'DELETE' THEN NEW.idventa END]) AS x
        WHERE x IS NOT NULL
    LOOP
        UPDATE venta
        SET importetotal = COALESCE((SELECT SUM(precioaplicado) FROM detalleventa WHERE idventa = v_id), 0)
        WHERE idventa = v_id;
    END LOOP;
    RETURN NULL;
END $$;

DROP TRIGGER IF EXISTS trg_venta_total ON detalleventa;
CREATE TRIGGER trg_venta_total
AFTER INSERT OR UPDATE OR DELETE ON detalleventa
FOR EACH ROW EXECUTE FUNCTION fn_venta_total();

CREATE OR REPLACE FUNCTION fn_vehiculo_vendido() RETURNS TRIGGER
LANGUAGE plpgsql AS $$
BEGIN
    IF TG_OP IN ('INSERT', 'UPDATE') THEN
        UPDATE vehiculo SET estadoinventario = 'Vendido' WHERE idvehiculo = NEW.idvehiculo;
    END IF;
    IF TG_OP IN ('DELETE', 'UPDATE') AND (TG_OP = 'DELETE' OR OLD.idvehiculo <> NEW.idvehiculo) THEN
        UPDATE vehiculo SET estadoinventario = 'Disponible'
        WHERE idvehiculo = OLD.idvehiculo AND estadoinventario = 'Vendido';
    END IF;
    RETURN NULL;
END $$;

DROP TRIGGER IF EXISTS trg_vehiculo_vendido ON detalleventa;
CREATE TRIGGER trg_vehiculo_vendido
AFTER INSERT OR UPDATE OF idvehiculo OR DELETE ON detalleventa
FOR EACH ROW EXECUTE FUNCTION fn_vehiculo_vendido();

GRANT ALL PRIVILEGES ON auditoria TO rol_administracion;
GRANT USAGE ON SEQUENCE auditoria_idauditoria_seq TO rol_administracion;
