\set ON_ERROR_STOP on

REVOKE INSERT, UPDATE ON renta, inspeccionrenta FROM rol_aplicacion;
REVOKE USAGE ON SEQUENCE renta_idrenta_seq, inspeccionrenta_idinspeccion_seq FROM rol_aplicacion;

REVOKE ALL ON PROCEDURE sp_registrar_venta(TEXT, TEXT, TEXT[], NUMERIC, INT) FROM PUBLIC;
REVOKE ALL ON PROCEDURE sp_registrar_devolucion(INT, INT, INT, TEXT, TIMESTAMP, NUMERIC) FROM PUBLIC;
REVOKE ALL ON PROCEDURE sp_archivar_rentas(TIMESTAMP, INT) FROM PUBLIC;

GRANT EXECUTE ON PROCEDURE sp_registrar_venta(TEXT, TEXT, TEXT[], NUMERIC, INT) TO rol_aplicacion, rol_administracion;
GRANT EXECUTE ON PROCEDURE sp_registrar_devolucion(INT, INT, INT, TEXT, TIMESTAMP, NUMERIC) TO rol_aplicacion, rol_administracion;
GRANT EXECUTE ON PROCEDURE sp_archivar_rentas(TIMESTAMP, INT) TO rol_administracion;

GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO rol_administracion;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO rol_administracion;
