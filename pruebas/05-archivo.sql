\set ON_ERROR_STOP on
\echo '--- Pruebas de edicion en lote (ejercicio 2.4) ---'

CREATE FUNCTION pg_temp.afirmar(ok BOOLEAN, msg TEXT) RETURNS TEXT LANGUAGE plpgsql AS $$
BEGIN
    IF ok IS NOT TRUE THEN RAISE EXCEPTION 'FALLA: %', msg; END IF;
    RETURN 'OK';
END $$;

CREATE FUNCTION pg_temp.conteos() RETURNS TEXT LANGUAGE sql AS $$
    SELECT format('renta=%s renta_archivo=%s inspeccionrenta=%s inspeccionrenta_archivo=%s',
        (SELECT COUNT(*) FROM renta), (SELECT COUNT(*) FROM renta_archivo),
        (SELECT COUNT(*) FROM inspeccionrenta), (SELECT COUNT(*) FROM inspeccionrenta_archivo))
$$;

SELECT (SELECT COUNT(*) FROM renta) + (SELECT COUNT(*) FROM renta_archivo) AS total_rentas,
       (SELECT COUNT(*) FROM inspeccionrenta) + (SELECT COUNT(*) FROM inspeccionrenta_archivo) AS total_inspecciones,
       pg_temp.conteos() AS inicio \gset
SELECT COUNT(*) AS por_archivar FROM renta WHERE estado IN ('Finalizada', 'Cancelada') AND fechahorainicio < '2026-10-01' \gset
SELECT COUNT(*) AS insp_por_archivar FROM inspeccionrenta WHERE idrenta IN (SELECT idrenta FROM renta WHERE estado IN ('Finalizada', 'Cancelada') AND fechahorainicio < '2026-10-01') \gset

\echo 'Antes:'
SELECT :'inicio' AS conteos;
BEGIN;
CALL sp_archivar_rentas('2026-10-01', 0);
\echo 'Despues:'
SELECT pg_temp.conteos() AS conteos;
SELECT pg_temp.afirmar((SELECT COUNT(*) FROM renta_archivo) = :por_archivar AND :por_archivar > 0, 'no se archivaron las rentas esperadas') \g /dev/null
SELECT pg_temp.afirmar((SELECT COUNT(*) FROM renta) + (SELECT COUNT(*) FROM renta_archivo) = :total_rentas, 'se perdio o duplico una renta') \g /dev/null
SELECT pg_temp.afirmar((SELECT COUNT(*) FROM inspeccionrenta) + (SELECT COUNT(*) FROM inspeccionrenta_archivo) = :total_inspecciones, 'se perdio o duplico una inspeccion') \g /dev/null
SELECT pg_temp.afirmar(NOT EXISTS (SELECT 1 FROM renta r JOIN renta_archivo a USING (idrenta)), 'una renta esta en ambas tablas') \g /dev/null
SELECT pg_temp.afirmar(NOT EXISTS (SELECT 1 FROM inspeccionrenta i JOIN inspeccionrenta_archivo a USING (idinspeccion)), 'una inspeccion esta en ambas tablas') \g /dev/null
SELECT pg_temp.afirmar(NOT EXISTS (SELECT 1 FROM inspeccionrenta_archivo a WHERE NOT EXISTS (SELECT 1 FROM renta_archivo r WHERE r.idrenta = a.idrenta)), 'inspeccion archivada sin su renta') \g /dev/null
SELECT pg_temp.afirmar(NOT EXISTS (
    SELECT 1 FROM renta_archivo r JOIN inspeccionrenta_archivo i USING (idrenta) JOIN vehiculo v ON v.idvehiculo = r.idvehiculo
    GROUP BY r.idvehiculo, v.kilometraje HAVING v.kilometraje < MAX(i.kilometraje)), 'el kilometraje del vehiculo quedo por debajo de la ultima lectura archivada') \g /dev/null
CALL sp_archivar_rentas('2026-10-01', 0);
SELECT pg_temp.afirmar((SELECT COUNT(*) FROM renta_archivo) = :por_archivar, 'una segunda corrida duplico filas') \g /dev/null
ROLLBACK;
\echo 'Tras ROLLBACK:'
SELECT pg_temp.conteos() AS conteos;
SELECT pg_temp.afirmar(pg_temp.conteos() = :'inicio', 'el ROLLBACK no restauro los conteos') \g /dev/null
\echo 'OK  archivo en lote: no se perdio ni duplico ningun renglon; segunda corrida archiva 0; ROLLBACK restaura todo'
