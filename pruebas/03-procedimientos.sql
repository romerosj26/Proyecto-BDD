\set ON_ERROR_STOP on
\echo '--- Pruebas de procedimientos almacenados (ejercicio 4.3) ---'

CREATE FUNCTION pg_temp.afirmar(ok BOOLEAN, msg TEXT) RETURNS TEXT LANGUAGE plpgsql AS $$
BEGIN
    IF ok IS NOT TRUE THEN RAISE EXCEPTION 'FALLA: %', msg; END IF;
    RETURN 'OK';
END $$;

CREATE FUNCTION pg_temp.conteos() RETURNS TEXT LANGUAGE sql AS $$
    SELECT format('venta=%s detalleventa=%s renta(Activa)=%s renta(Finalizada)=%s inspeccionrenta=%s',
        (SELECT COUNT(*) FROM venta), (SELECT COUNT(*) FROM detalleventa),
        (SELECT COUNT(*) FROM renta WHERE estado = 'Activa'), (SELECT COUNT(*) FROM renta WHERE estado = 'Finalizada'),
        (SELECT COUNT(*) FROM inspeccionrenta))
$$;

CREATE FUNCTION pg_temp.intentar(sentencia TEXT) RETURNS TEXT LANGUAGE plpgsql AS $$
DECLARE
    v_msg TEXT;
BEGIN
    EXECUTE sentencia;
    RETURN NULL;
EXCEPTION WHEN OTHERS THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    RETURN v_msg;
END $$;

SELECT array_agg(v.vin ORDER BY v.idvehiculo)::TEXT AS vins_libres FROM vehiculo v JOIN vehiculoventa vv USING (idvehiculo) WHERE v.estadoinventario = 'Disponible' \gset
SELECT vin AS vin_vendido FROM vehiculo WHERE estadoinventario = 'Vendido' ORDER BY idvehiculo LIMIT 1 \gset
SELECT correo AS correo_cliente FROM cliente ORDER BY idcliente LIMIT 1 \gset

\echo 'sp_registrar_venta: llamada exitosa'
SELECT pg_temp.conteos() AS antes;
BEGIN;
CALL sp_registrar_venta(:'correo_cliente', 'EMP-001', :'vins_libres'::TEXT[], 5);
SELECT pg_temp.conteos() AS despues;
SELECT pg_temp.afirmar(
    (SELECT COUNT(*) FROM detalleventa) = 16
    AND (SELECT importetotal FROM venta ORDER BY idventa DESC LIMIT 1) =
        (SELECT ROUND(SUM(vv.precioventa) * 0.95, 2) FROM vehiculoventa vv JOIN vehiculo v USING (idvehiculo) WHERE v.vin = ANY (:'vins_libres'::TEXT[])),
    'la venta no quedo con dos lineas y el total con 5 por ciento de descuento') \g /dev/null
ROLLBACK;
\echo 'OK  llamada exitosa: +1 venta, +2 lineas, total con descuento (se deshace con ROLLBACK)'

\echo 'sp_registrar_venta: llamada rechazada (segunda linea ya vendida)'
SELECT pg_temp.conteos() AS antes \gset
SELECT pg_temp.intentar(format('CALL sp_registrar_venta(%L, ''EMP-001'', ARRAY[%L, %L], 0)', :'correo_cliente', (:'vins_libres'::TEXT[])[1], :'vin_vendido')) AS mensaje;
SELECT pg_temp.conteos() AS despues;
SELECT pg_temp.afirmar(pg_temp.conteos() = :'antes', 'la llamada rechazada dejo cambios en la base') \g /dev/null
SELECT pg_temp.afirmar(pg_temp.intentar(format('CALL sp_registrar_venta(%L, ''EMP-001'', ARRAY[%L], 30)', :'correo_cliente', (:'vins_libres'::TEXT[])[1])) LIKE '%descuento%', 'descuento fuera de rango sin mensaje claro') \g /dev/null
SELECT pg_temp.afirmar(pg_temp.intentar('CALL sp_registrar_venta(''nadie@example.com'', ''EMP-001'', ARRAY[''X''], 0)') LIKE '%No existe un cliente%', 'cliente inexistente sin mensaje claro') \g /dev/null
SELECT pg_temp.afirmar(pg_temp.conteos() = :'antes', 'las llamadas rechazadas dejaron cambios') \g /dev/null
\echo 'OK  llamadas rechazadas: mensaje util y base intacta (la venta ya insertada se deshizo)'

SELECT idrenta AS id_activa FROM renta WHERE estado = 'Activa' ORDER BY idrenta LIMIT 1 \gset
SELECT idrenta AS id_finalizada FROM renta WHERE estado = 'Finalizada' ORDER BY idrenta LIMIT 1 \gset
SELECT fechahorainicio + INTERVAL '3 days 2 hours' AS devolucion FROM renta WHERE idrenta = :id_activa \gset
SELECT kilometraje AS km_entrega FROM inspeccionrenta WHERE idrenta = :id_activa AND tipo = 'Entrega' \gset
SELECT tarifaaplicada AS tarifa FROM renta WHERE idrenta = :id_activa \gset

\echo 'sp_registrar_devolucion: llamada exitosa'
SELECT pg_temp.conteos() AS antes;
BEGIN;
CALL sp_registrar_devolucion(:id_activa, :km_entrega + 350, 60, 'Sin danos', :'devolucion');
SELECT pg_temp.conteos() AS despues;
SELECT pg_temp.afirmar(
    (SELECT estado FROM renta WHERE idrenta = :id_activa) = 'Finalizada'
    AND (SELECT importetotal FROM renta WHERE idrenta = :id_activa) = :tarifa * 4
    AND (SELECT COUNT(*) FROM inspeccionrenta WHERE idrenta = :id_activa AND tipo = 'Devolución') = 1,
    'la devolucion no finalizo la renta con importe de 4 dias') \g /dev/null
ROLLBACK;
\echo 'OK  llamada exitosa: renta Finalizada, 4 dias cobrados, +1 inspeccion de devolucion (se deshace con ROLLBACK)'

\echo 'sp_registrar_devolucion: llamadas rechazadas'
SELECT pg_temp.conteos() AS antes \gset
SELECT pg_temp.intentar(format('CALL sp_registrar_devolucion(%s, %s, 60, NULL, %L)', :id_finalizada, :km_entrega + 10, :'devolucion')) AS mensaje;
SELECT pg_temp.afirmar(pg_temp.intentar(format('CALL sp_registrar_devolucion(%s, %s, 60, NULL, %L)', :id_activa, :km_entrega - 1, :'devolucion')) LIKE '%kilometraje%', 'km menor al de entrega sin mensaje claro') \g /dev/null
SELECT pg_temp.afirmar(pg_temp.intentar(format('CALL sp_registrar_devolucion(%s, %s, 120, NULL, %L)', :id_activa, :km_entrega + 10, :'devolucion')) LIKE '%combustible%', 'combustible fuera de rango sin mensaje claro') \g /dev/null
SELECT pg_temp.afirmar(pg_temp.conteos() = :'antes', 'las devoluciones rechazadas dejaron cambios') \g /dev/null
SELECT pg_temp.conteos() AS despues;
\echo 'OK  devoluciones rechazadas: renta ya finalizada, kilometraje menor, combustible invalido; base intacta'
