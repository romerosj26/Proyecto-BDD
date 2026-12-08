\set ON_ERROR_STOP on
\echo '--- Pruebas de disparadores (ejercicio 4.2) ---'

DO $$
DECLARE
    v_veh INT := (SELECT MIN(idvehiculo) FROM vehiculorenta);
    v_msg TEXT;
BEGIN
    UPDATE vehiculo SET estadoinventario = 'Fuera de servicio' WHERE idvehiculo = v_veh;
    BEGIN
        INSERT INTO renta (idcliente, idempleado, idvehiculo, fechahorainicio, fechahoradevprevista, tarifaaplicada, importetotal, estado)
        VALUES (1, 1, v_veh, '2027-06-01 10:00', '2027-06-03 10:00', 500, 1000, 'Reservada');
        RAISE EXCEPTION 'el disparador no rechazo la renta de un vehiculo fuera de servicio';
    EXCEPTION WHEN check_violation THEN
        GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
        IF v_msg NOT LIKE '%no esta disponible%' THEN
            RAISE EXCEPTION 'mensaje inesperado: %', v_msg;
        END IF;
    END;
    INSERT INTO renta (idcliente, idempleado, idvehiculo, fechahorainicio, fechahoradevprevista, tarifaaplicada, importetotal, estado)
    VALUES (1, 1, v_veh, '2027-06-01 10:00', '2027-06-03 10:00', 500, 0, 'Cancelada');
    UPDATE vehiculo SET estadoinventario = 'Disponible' WHERE idvehiculo = v_veh;
    INSERT INTO renta (idcliente, idempleado, idvehiculo, fechahorainicio, fechahoradevprevista, tarifaaplicada, importetotal, estado)
    VALUES (1, 1, v_veh, '2027-06-01 10:00', '2027-06-03 10:00', 500, 1000, 'Reservada');
    RAISE EXCEPTION 'REVERSA' USING ERRCODE = 'P0002';
EXCEPTION WHEN SQLSTATE 'P0002' THEN
    NULL;
END $$;
\echo 'OK  trg_renta_validar rechaza rentar un vehiculo no disponible y no actua con uno disponible ni con rentas canceladas'

DO $$
DECLARE
    v_veh INT := (SELECT vv.idvehiculo FROM vehiculoventa vv JOIN vehiculo v USING (idvehiculo)
                  WHERE v.estadoinventario = 'Disponible' ORDER BY vv.idvehiculo LIMIT 1);
    v_id INT;
BEGIN
    INSERT INTO venta (idcliente, idempleado, fecha, importetotal) VALUES (1, 1, CURRENT_DATE, 0) RETURNING idventa INTO v_id;
    UPDATE vehiculo SET estadoinventario = 'Fuera de servicio' WHERE idvehiculo = v_veh;
    BEGIN
        INSERT INTO detalleventa VALUES (v_id, 1, v_veh, 1000);
        RAISE EXCEPTION 'el disparador no rechazo vender un vehiculo fuera de servicio';
    EXCEPTION WHEN check_violation THEN
        NULL;
    END;
    UPDATE vehiculo SET estadoinventario = 'Disponible' WHERE idvehiculo = v_veh;
    INSERT INTO detalleventa VALUES (v_id, 1, v_veh, 1000);
    RAISE EXCEPTION 'REVERSA' USING ERRCODE = 'P0002';
EXCEPTION WHEN SQLSTATE 'P0002' THEN
    NULL;
END $$;
\echo 'OK  trg_detalleventa_validar rechaza vender un vehiculo fuera de servicio y deja pasar uno disponible'

DO $$
DECLARE
    v_a INT;
    v_b INT := (SELECT MIN(idventa) FROM venta);
    v_ids INT[] := ARRAY(SELECT vv.idvehiculo FROM vehiculoventa vv JOIN vehiculo v USING (idvehiculo)
                         WHERE v.estadoinventario = 'Disponible' ORDER BY vv.idvehiculo LIMIT 2);
    v_otro_antes NUMERIC;
BEGIN
    INSERT INTO venta (idcliente, idempleado, fecha, importetotal) VALUES (1, 1, CURRENT_DATE, 0) RETURNING idventa INTO v_a;
    INSERT INTO detalleventa VALUES (v_a, 1, v_ids[1], 1000);
    INSERT INTO detalleventa VALUES (v_a, 2, v_ids[2], 2500);
    IF (SELECT importetotal FROM venta WHERE idventa = v_a) <> 3500 THEN
        RAISE EXCEPTION 'total tras insertar lineas: %', (SELECT importetotal FROM venta WHERE idventa = v_a);
    END IF;
    v_otro_antes := (SELECT importetotal FROM venta WHERE idventa = v_b);
    UPDATE detalleventa SET precioaplicado = 1200 WHERE idventa = v_a AND numlinea = 1;
    IF (SELECT importetotal FROM venta WHERE idventa = v_a) <> 3700 THEN
        RAISE EXCEPTION 'total tras actualizar una linea';
    END IF;
    IF (SELECT importetotal FROM venta WHERE idventa = v_b) <> v_otro_antes THEN
        RAISE EXCEPTION 'el disparador modifico el total de otra venta';
    END IF;
    DELETE FROM detalleventa WHERE idventa = v_a AND numlinea = 2;
    IF (SELECT importetotal FROM venta WHERE idventa = v_a) <> 1200 THEN
        RAISE EXCEPTION 'total tras borrar una linea';
    END IF;
    IF EXISTS (SELECT 1 FROM venta v WHERE v.importetotal <> COALESCE((SELECT SUM(precioaplicado) FROM detalleventa d WHERE d.idventa = v.idventa), 0)) THEN
        RAISE EXCEPTION 'hay ventas con total descuadrado';
    END IF;
    RAISE EXCEPTION 'REVERSA' USING ERRCODE = 'P0002';
EXCEPTION WHEN SQLSTATE 'P0002' THEN
    NULL;
END $$;
\echo 'OK  trg_venta_total mantiene venta.importetotal en alta, cambio y baja de lineas, sin tocar otras ventas'

DO $$
DECLARE
    v_a INT;
    v_veh INT := (SELECT vv.idvehiculo FROM vehiculoventa vv JOIN vehiculo v USING (idvehiculo)
                  WHERE v.estadoinventario = 'Disponible' ORDER BY vv.idvehiculo LIMIT 1);
BEGIN
    INSERT INTO venta (idcliente, idempleado, fecha, importetotal) VALUES (1, 1, CURRENT_DATE, 0) RETURNING idventa INTO v_a;
    INSERT INTO detalleventa VALUES (v_a, 1, v_veh, 1000);
    IF (SELECT estadoinventario FROM vehiculo WHERE idvehiculo = v_veh) <> 'Vendido' THEN
        RAISE EXCEPTION 'el vehiculo no quedo Vendido tras la venta';
    END IF;
    UPDATE detalleventa SET precioaplicado = 900 WHERE idventa = v_a AND numlinea = 1;
    IF (SELECT estadoinventario FROM vehiculo WHERE idvehiculo = v_veh) <> 'Vendido' THEN
        RAISE EXCEPTION 'cambiar el precio altero el estado del vehiculo';
    END IF;
    DELETE FROM detalleventa WHERE idventa = v_a AND numlinea = 1;
    IF (SELECT estadoinventario FROM vehiculo WHERE idvehiculo = v_veh) <> 'Disponible' THEN
        RAISE EXCEPTION 'el vehiculo no volvio a Disponible tras anular la linea';
    END IF;
    IF EXISTS (SELECT 1 FROM vehiculo v WHERE (v.estadoinventario = 'Vendido') <> EXISTS (SELECT 1 FROM detalleventa d WHERE d.idvehiculo = v.idvehiculo)) THEN
        RAISE EXCEPTION 'hay vehiculos con estado inconsistente con detalleventa';
    END IF;
    RAISE EXCEPTION 'REVERSA' USING ERRCODE = 'P0002';
EXCEPTION WHEN SQLSTATE 'P0002' THEN
    NULL;
END $$;
\echo 'OK  trg_vehiculo_vendido marca Vendido al vender, regresa a Disponible al anular y no actua al cambiar solo el precio'

DO $$
DECLARE
    v_antes BIGINT := (SELECT COUNT(*) FROM auditoria);
    v_reg RECORD;
    v_veh INT := (SELECT MIN(idvehiculo) FROM vehiculorenta);
    v_rent INT := (SELECT MIN(idrenta) FROM renta WHERE estado <> 'Cancelada');
    v_est TEXT := (SELECT estado FROM renta WHERE idrenta = (SELECT MIN(idrenta) FROM renta WHERE estado <> 'Cancelada'));
BEGIN
    UPDATE renta SET estado = 'Cancelada' WHERE idrenta = v_rent;
    SELECT * INTO v_reg FROM auditoria WHERE idauditoria = (SELECT MAX(idauditoria) FROM auditoria);
    IF (SELECT COUNT(*) FROM auditoria) <> v_antes + 1 OR v_reg.tabla <> 'renta' OR v_reg.operacion <> 'UPDATE'
       OR v_reg.antes ->> 'estado' <> v_est OR v_reg.despues ->> 'estado' <> 'Cancelada'
       OR v_reg.idregistro <> v_rent::TEXT OR v_reg.usuario_sesion IS NULL OR v_reg.fecha IS NULL THEN
        RAISE EXCEPTION 'la auditoria de renta no registro quien, que y cuando';
    END IF;
    UPDATE vehiculorenta SET tarifadiaria = tarifadiaria WHERE idvehiculo = v_veh;
    IF (SELECT COUNT(*) FROM auditoria) <> v_antes + 1 THEN
        RAISE EXCEPTION 'la auditoria registro un UPDATE que no cambio la tarifa';
    END IF;
    UPDATE vehiculorenta SET tarifadiaria = tarifadiaria + 10 WHERE idvehiculo = v_veh;
    IF (SELECT COUNT(*) FROM auditoria) <> v_antes + 2 OR
       (SELECT despues ->> 'tarifadiaria' FROM auditoria ORDER BY idauditoria DESC LIMIT 1)::NUMERIC
       <> (SELECT tarifadiaria FROM vehiculorenta WHERE idvehiculo = v_veh) THEN
        RAISE EXCEPTION 'la auditoria no registro el cambio de tarifa';
    END IF;
    RAISE EXCEPTION 'REVERSA' USING ERRCODE = 'P0002';
EXCEPTION WHEN SQLSTATE 'P0002' THEN
    NULL;
END $$;
\echo 'OK  trg_auditar registra tabla, operacion, valores, usuario y fecha; no registra UPDATE que no cambia el valor'
