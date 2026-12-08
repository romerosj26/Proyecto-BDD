\set ON_ERROR_STOP on

DO $$
DECLARE
    r TEXT;
BEGIN
    FOREACH r IN ARRAY ARRAY['rol_aplicacion', 'rol_consulta', 'rol_administracion'] LOOP
        IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = r) THEN
            EXECUTE format('CREATE ROLE %I NOLOGIN', r);
        END IF;
    END LOOP;
    IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'app_carga') THEN
        CREATE ROLE app_carga LOGIN PASSWORD 'app_carga_demo';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'usr_consulta') THEN
        CREATE ROLE usr_consulta LOGIN PASSWORD 'usr_consulta_demo';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'usr_admin') THEN
        CREATE ROLE usr_admin LOGIN PASSWORD 'usr_admin_demo';
    END IF;
    EXECUTE format('GRANT CONNECT ON DATABASE %I TO rol_aplicacion, rol_consulta, rol_administracion', current_database());
END $$;

GRANT rol_aplicacion TO app_carga;
GRANT rol_consulta TO usr_consulta;
GRANT rol_administracion TO usr_admin;

GRANT USAGE ON SCHEMA public TO rol_aplicacion, rol_consulta, rol_administracion;
GRANT CREATE ON SCHEMA public TO rol_administracion;

GRANT SELECT ON ALL TABLES IN SCHEMA public TO rol_consulta;
REVOKE SELECT ON usuario FROM rol_consulta;
GRANT SELECT, INSERT, UPDATE ON renta, inspeccionrenta TO rol_aplicacion;
GRANT USAGE ON SEQUENCE renta_idrenta_seq, inspeccionrenta_idinspeccion_seq TO rol_aplicacion;
GRANT SELECT ON ALL SEQUENCES IN SCHEMA public TO rol_consulta;

GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO rol_administracion;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO rol_administracion;
