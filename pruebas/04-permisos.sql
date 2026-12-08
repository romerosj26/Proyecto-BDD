\set ON_ERROR_STOP on
\echo '--- Pruebas de permisos (ejercicio 4.4) ---'

CREATE FUNCTION pg_temp.negado(rol TEXT, sentencia TEXT) RETURNS BOOLEAN LANGUAGE plpgsql AS $$
BEGIN
    EXECUTE format('SET LOCAL ROLE %I', rol);
    BEGIN
        EXECUTE sentencia;
        RESET ROLE;
        RETURN FALSE;
    EXCEPTION WHEN insufficient_privilege THEN
        RESET ROLE;
        RETURN TRUE;
    END;
END $$;

CREATE FUNCTION pg_temp.permitido(rol TEXT, sentencia TEXT) RETURNS BOOLEAN LANGUAGE plpgsql AS $$
BEGIN
    EXECUTE format('SET LOCAL ROLE %I', rol);
    EXECUTE sentencia;
    RESET ROLE;
    RETURN TRUE;
END $$;

SELECT idrenta AS id_activa FROM renta WHERE estado = 'Activa' ORDER BY idrenta LIMIT 1 \gset
SELECT fechahorainicio + INTERVAL '2 days' AS devolucion FROM renta WHERE idrenta = :id_activa \gset
SELECT kilometraje + 10 AS km FROM inspeccionrenta WHERE idrenta = :id_activa AND tipo = 'Entrega' \gset

BEGIN;

CREATE FUNCTION pg_temp.afirmar(ok BOOLEAN, msg TEXT) RETURNS TEXT LANGUAGE plpgsql AS $$
BEGIN
    IF ok IS NOT TRUE THEN RAISE EXCEPTION 'FALLA: %', msg; END IF;
    RETURN 'OK';
END $$;

SELECT pg_temp.afirmar(NOT has_table_privilege('app_carga', 'renta', 'INSERT') AND NOT has_table_privilege('app_carga', 'renta', 'UPDATE')
    AND NOT has_table_privilege('app_carga', 'renta', 'DELETE') AND NOT has_table_privilege('app_carga', 'inspeccionrenta', 'INSERT'),
    'app_carga conserva escritura directa') \g /dev/null
\echo 'OK  app_carga ya no tiene INSERT, UPDATE ni DELETE directos sobre renta e inspeccionrenta'

SELECT pg_temp.afirmar(pg_temp.negado('app_carga', format('UPDATE renta SET estado = ''Cancelada'' WHERE idrenta = %s', :id_activa)), 'app_carga pudo actualizar renta') \g /dev/null
SELECT pg_temp.afirmar(pg_temp.negado('app_carga', 'DELETE FROM inspeccionrenta'), 'app_carga pudo borrar inspecciones') \g /dev/null
SELECT pg_temp.afirmar(pg_temp.negado('app_carga', 'SELECT * FROM usuario'), 'app_carga pudo leer usuario') \g /dev/null
\echo 'OK  app_carga recibe permission denied al escribir directo en las tablas y al leer usuario'

SELECT pg_temp.afirmar(pg_temp.permitido('app_carga', format('CALL sp_registrar_devolucion(%s, %s, 50, ''Prueba de permisos'', %L, NULL)', :id_activa, :km, :'devolucion')), 'app_carga no pudo ejecutar el procedimiento') \g /dev/null
SELECT pg_temp.afirmar((SELECT estado FROM renta WHERE idrenta = :id_activa) = 'Finalizada', 'el procedimiento no modifico la renta') \g /dev/null
SELECT pg_temp.afirmar((SELECT usuario_actual FROM auditoria WHERE tabla = 'renta' ORDER BY idauditoria DESC LIMIT 1) = 'postgres', 'el procedimiento no corrio con los permisos del duenio') \g /dev/null
\echo 'OK  app_carga ejecuta sp_registrar_devolucion (SECURITY DEFINER) y la renta cambia aunque no pueda escribir en la tabla'

SELECT pg_temp.afirmar(pg_temp.negado('usr_consulta', format('CALL sp_registrar_devolucion(%s, %s, 50, NULL, %L, NULL)', :id_activa, :km, :'devolucion')), 'usr_consulta pudo ejecutar el procedimiento') \g /dev/null
SELECT pg_temp.afirmar(pg_temp.negado('app_carga', 'CALL sp_archivar_rentas(''2026-10-01'', 0)'), 'app_carga pudo archivar rentas') \g /dev/null
SELECT pg_temp.afirmar(pg_temp.negado('usr_consulta', 'SELECT * FROM auditoria'), 'usr_consulta pudo leer la auditoria') \g /dev/null
SELECT pg_temp.afirmar(pg_temp.permitido('usr_admin', 'CALL sp_archivar_rentas(''2026-10-01'', 0)'), 'usr_admin no pudo archivar') \g /dev/null
\echo 'OK  EXECUTE solo para quien corresponde: usr_consulta y app_carga rechazados donde no tienen permiso, usr_admin permitido'
ROLLBACK;
